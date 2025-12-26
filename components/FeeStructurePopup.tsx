
import React, { useState, useEffect, useMemo } from 'react';
import { X, Save, IndianRupee, Plus, Trash2, AlertCircle, Calendar, Tags, Layers, Calculator } from 'lucide-react';
import { FeeStructure, FeeInstallment, ClassSection } from '../types';
import { generateId, formatCurrency } from '../utils/format';

interface FeeStructurePopupProps {
  classes: ClassSection[];
  initialData?: FeeStructure;
  onSave: (fee: FeeStructure) => void;
  onClose: () => void;
}

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const FeeStructurePopup: React.FC<FeeStructurePopupProps> = ({ classes, initialData, onSave, onClose }) => {
  const [classId, setClassId] = useState(initialData?.classId || '');
  const [stream, setStream] = useState(initialData?.stream || '');
  const [optionalSubjectId, setOptionalSubjectId] = useState(initialData?.optionalSubjectId || '');
  const [baseFee, setBaseFee] = useState<number>(initialData?.baseFee || 0);
  const [installments, setInstallments] = useState<FeeInstallment[]>(initialData?.installments || []);

  // --- LOGIC: AGGREGATE DISTINCT BASE CLASS NAMES ---
  const uniqueClassNames = useMemo(() => {
    const bases = classes.map(c => getBaseName(c.name));
    return Array.from(new Set(bases)).sort();
  }, [classes]);

  // --- LOGIC: AGGREGATE CONFIGS FOR SELECTED BASE NAME ---
  const matchingClassConfigs = useMemo(() => {
    if (!classId) return [];
    return classes.filter(c => getBaseName(c.name) === classId);
  }, [classId, classes]);

  // --- LOGIC: AGGREGATE STREAMS FOR THE SELECTED CLASS NAME ---
  const availableStreams = useMemo(() => {
    const streams = matchingClassConfigs.flatMap(c => {
      const explicit = c.streams || [];
      const original = c.name;
      const base = getBaseName(original);
      if (original !== base) {
        const extracted = original.replace(base, '').trim();
        if (extracted) return [...explicit, extracted];
      }
      return explicit;
    });
    return Array.from(new Set(streams)).sort();
  }, [matchingClassConfigs]);

  // --- LOGIC: AGGREGATE OPTIONALS FILTERED BY STREAM (IF SELECTED) ---
  const availableOptionals = useMemo(() => {
    let configs = matchingClassConfigs;
    if (stream) {
      const lowerStream = stream.toLowerCase();
      configs = matchingClassConfigs.filter(c => {
        const namePart = c.name.toLowerCase().replace(classId.toLowerCase(), '').trim();
        const matchesName = namePart === lowerStream || namePart.includes(lowerStream);
        const explicitMatches = c.streams?.some(s => s.toLowerCase() === lowerStream);
        return matchesName || explicitMatches;
      });
    }
    const optionals = configs.flatMap(c => c.optionalSubjects || []);
    return Array.from(new Set(optionals)).sort();
  }, [classId, stream, matchingClassConfigs]);

  // --- RULE: Stream visibility strictly for 11 and 12 ---
  const isHigherSecondary = useMemo(() => {
    const name = classId.toLowerCase();
    return name.includes('11') || name.includes('12') || availableStreams.length > 0;
  }, [classId, availableStreams]);

  const totalInstallmentsAmount = installments.reduce((sum, inst) => sum + inst.amount, 0);
  const isMismatch = installments.length > 0 && totalInstallmentsAmount !== baseFee;

  useEffect(() => {
    if (initialData?.classId !== classId) {
      setStream('');
      setOptionalSubjectId('');
    }
  }, [classId, initialData]);

  const handleAddInstallment = () => {
    const nextNum = installments.length + 1;
    setInstallments([...installments, {
      name: `Slot ${nextNum}`,
      amount: 0,
      fromMonth: 'April',
      toMonth: 'June'
    }]);
  };

  const handleRemoveInstallment = (index: number) => {
    setInstallments(installments.filter((_, i) => i !== index));
  };

  const updateInstallment = (index: number, updates: Partial<FeeInstallment>) => {
    setInstallments(installments.map((inst, i) => i === index ? { ...inst, ...updates } : inst));
  };

  const handleSave = () => {
    if (!classId || baseFee <= 0) {
      alert("Please select a class and set a valid base fee.");
      return;
    }
    if (isMismatch) {
      alert(`Balance Mismatch: Total installments (${formatCurrency(totalInstallmentsAmount)}) do not match target fee (${formatCurrency(baseFee)}).`);
      return;
    }

    const fee: FeeStructure = {
      id: initialData?.id || generateId(),
      classId,
      stream: stream || undefined,
      optionalSubjectId: optionalSubjectId || undefined,
      medium: 'English',
      baseFee,
      installments
    };

    onSave(fee);
  };

  const labelStyle = "text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1";
  const inputStyle = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all";

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[500] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 p-8 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg border border-white/10">
              <IndianRupee size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight">{initialData ? 'Update' : 'Define'} Fee Matrix</h3>
              <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest mt-0.5">Financial Registry Entry</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/20">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="space-y-1">
              <label className={labelStyle}>Academic Unit / Grade</label>
              <select value={classId} onChange={e => setClassId(e.target.value)} className={inputStyle}>
                <option value="">Select Unit...</option>
                {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={labelStyle}>Annual Target Fee</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="number" 
                    value={baseFee || ''} 
                    onChange={e => setBaseFee(Number(e.target.value))} 
                    className={`${inputStyle} pl-10 font-black text-indigo-600`} 
                    placeholder="0.00"
                  />
                </div>
              </div>

              {classId && (isHigherSecondary || availableOptionals.length > 0) ? (
                <div className="space-y-1">
                  <label className={labelStyle}>Specialization / Stream</label>
                  {isHigherSecondary ? (
                    <select value={stream} onChange={e => setStream(e.target.value)} className={inputStyle}>
                      <option value="">Select Stream</option>
                      {availableStreams.map(s => <option key={s} value={s}>{s}</option>)}
                      {!availableStreams.length && (
                        <>
                          <option value="Science">Science</option>
                          <option value="Commerce">Commerce</option>
                          <option value="Arts">Arts</option>
                        </>
                      )}
                    </select>
                  ) : (
                    <select value={optionalSubjectId} onChange={e => setOptionalSubjectId(e.target.value)} className={inputStyle}>
                      <option value="">Base Grade Fee</option>
                      {availableOptionals.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  )}
                </div>
              ) : null}
            </div>
            
            {stream && availableOptionals.length > 0 && (
              <div className="space-y-1 animate-in fade-in">
                <label className={labelStyle}>Linked Optional (If Any)</label>
                <select value={optionalSubjectId} onChange={e => setOptionalSubjectId(e.target.value)} className={inputStyle}>
                  <option value="">Standard Stream Fee</option>
                  {availableOptionals.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
              </div>
            )}
          </div>

          {/* Installments Block */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-2">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Payment Slots</h4>
              <button onClick={handleAddInstallment} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase shadow-lg shadow-emerald-100"><Plus size={12} /> Add Slot</button>
            </div>
            <div className="space-y-3">
              {installments.map((inst, idx) => (
                <div key={idx} className="flex gap-3 items-center group animate-in slide-in-from-top-2">
                  <div className="flex-1 grid grid-cols-12 gap-2 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                    <input type="text" value={inst.name} onChange={e => updateInstallment(idx, { name: e.target.value })} className="col-span-4 bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold outline-none" placeholder="Name" />
                    <div className="col-span-4 relative">
                      <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-300" size={12} />
                      <input type="number" value={inst.amount || ''} onChange={e => updateInstallment(idx, { amount: Number(e.target.value) })} className="w-full bg-slate-50/50 border border-slate-200 rounded-lg pl-6 pr-2 py-1.5 text-xs font-black text-emerald-600 outline-none" placeholder="Amount" />
                    </div>
                    <div className="col-span-4 flex items-center gap-1">
                      <input type="text" value={inst.fromMonth} onChange={e => updateInstallment(idx, { fromMonth: e.target.value })} className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] font-bold text-center" placeholder="From" />
                      <input type="text" value={inst.toMonth} onChange={e => updateInstallment(idx, { toMonth: e.target.value })} className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] font-bold text-center" placeholder="To" />
                    </div>
                  </div>
                  <button onClick={() => handleRemoveInstallment(idx)} className="p-2.5 text-slate-300 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 bg-slate-50 border-t border-slate-200 space-y-6 shrink-0">
          <div className="flex items-center justify-between px-2">
            <div className="flex flex-col">
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total vs Target</span>
               <div className="flex items-baseline gap-3">
                  <span className={`text-3xl font-black tracking-tighter ${isMismatch ? 'text-rose-600' : 'text-emerald-600'}`}>{formatCurrency(totalInstallmentsAmount)}</span>
                  <span className="text-xs font-bold text-slate-400">/ {formatCurrency(baseFee)}</span>
               </div>
            </div>
            <button onClick={handleSave} disabled={isMismatch || baseFee <= 0} className="px-12 py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-30">
              <Save size={16} /> Commit Fee Matrix
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeeStructurePopup;
