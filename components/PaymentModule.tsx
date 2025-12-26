
import React, { useState, useMemo, useEffect } from 'react';
import { IndianRupee, Search, Phone, MessageSquare, X, ShieldCheck, User, Smartphone, Bus, Layers, CheckCircle2 } from 'lucide-react';
import { Student, PaymentRecord, AppMode, ClassSection, FeeStructure } from '../types';
import { formatCurrency, generateId } from '../utils/format';

interface PaymentModuleProps {
  mode: AppMode;
  students: Student[];
  classes: ClassSection[];
  feeStructures: FeeStructure[];
  onCollect: (records: PaymentRecord[]) => void;
  onUpdateStudent: (id: string, updates: Partial<Student>) => void;
}

type FeeTypeFilter = 'All' | 'Tuition' | 'Transportation';

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const PaymentModule: React.FC<PaymentModuleProps> = ({ mode, students, classes, feeStructures, onCollect, onUpdateStudent }) => {
  const [feeTypeFilter, setFeeTypeFilter] = useState<FeeTypeFilter>('All');
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedInstallment, setSelectedInstallment] = useState('');
  const [selectedStream, setSelectedStream] = useState('');

  const [showCollectModal, setShowCollectModal] = useState<Student | null>(null);
  const [showSetBusModal, setShowSetBusModal] = useState<Student | null>(null);

  const [targetInstallment, setTargetInstallment] = useState('');
  const [tuitionPayNow, setTuitionPayNow] = useState<number>(0);
  const [transportPayNow, setTransportPayNow] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<PaymentRecord['mode']>('Cash');
  const [busFeeValue, setBusFeeValue] = useState<number>(0);

  // --- LOGIC: AGGREGATE DISTINCT BASE CLASS NAMES ---
  const uniqueClassNames = useMemo(() => {
    const bases = classes.map(c => getBaseName(c.name));
    return Array.from(new Set(bases)).sort();
  }, [classes]);

  // --- LOGIC: AGGREGATE STREAMS & SECTIONS FOR ALL MATCHING BASE NAMES ---
  const matchingClassConfigs = useMemo(() => {
    if (!selectedClass) return [];
    return classes.filter(c => getBaseName(c.name) === selectedClass);
  }, [selectedClass, classes]);

  const availableSections = useMemo(() => {
    const sections = matchingClassConfigs.flatMap(c => c.sections || []);
    return Array.from(new Set(sections)).sort();
  }, [matchingClassConfigs]);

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

  const calcTuitionDue = (s: Student) => Math.max(0, s.totalNetDue - s.paidAmount);
  const calcTransportDue = (s: Student) => Math.max(0, s.transportTotalFee - s.transportPaidAmount);

  const getInstallmentDue = (student: Student, installmentName: string) => {
    const feeConfig = feeStructures.find(f => f.classId === student.targetClass && (!f.stream || f.stream === student.stream));
    if (!feeConfig) return 0;
    
    let cumulativeRequiredBefore = 0;
    let targetSlotAmount = 0;
    let found = false;

    for (const inst of feeConfig.installments) {
      if (inst.name === installmentName) {
        targetSlotAmount = inst.amount;
        found = true;
        break;
      }
      cumulativeRequiredBefore += inst.amount;
    }
    if (!found) return 0;

    const paidSoFar = student.paidAmount;
    const amountAvailableForThisSlot = Math.max(0, paidSoFar - cumulativeRequiredBefore);
    return Math.max(0, targetSlotAmount - amountAvailableForThisSlot);
  };

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const tDue = calcTuitionDue(s);
      const bDue = calcTransportDue(s);
      
      const matchesSearch = `${s.firstName} ${s.lastName}`.toLowerCase().includes(search.toLowerCase()) || 
                            s.admissionNo.toLowerCase().includes(search.toLowerCase());
      const matchesClass = selectedClass ? s.targetClass === selectedClass : true;
      const matchesSection = selectedSection ? s.section === selectedSection : true;
      const matchesStream = selectedStream ? s.stream === selectedStream : true;

      if (!matchesSearch || !matchesClass || !matchesSection || !matchesStream) return false;

      if (feeTypeFilter === 'Tuition') {
        if (selectedInstallment) return getInstallmentDue(s, selectedInstallment) > 0;
        return tDue > 0;
      }
      if (feeTypeFilter === 'Transportation') {
        return bDue > 0 || s.transportTotalFee === 0;
      }
      
      const hasAnyDue = selectedInstallment ? (getInstallmentDue(s, selectedInstallment) > 0 || bDue > 0 || s.transportTotalFee === 0) : (tDue > 0 || bDue > 0 || s.transportTotalFee === 0);
      return search ? true : hasAnyDue;
    }).sort((a, b) => {
      if (a.transportTotalFee === 0 && b.transportTotalFee !== 0) return -1;
      if (a.transportTotalFee !== 0 && b.transportTotalFee === 0) return 1;
      return (b.carryForwardDues || 0) - (a.carryForwardDues || 0);
    });
  }, [students, search, selectedClass, selectedSection, selectedInstallment, selectedStream, feeTypeFilter, feeStructures]);

  useEffect(() => {
    if (showCollectModal) {
      setTuitionPayNow(0);
      setTransportPayNow(0);
      setPaymentMode('Cash');
      if (selectedInstallment) {
        setTargetInstallment(selectedInstallment);
        setTuitionPayNow(getInstallmentDue(showCollectModal, selectedInstallment));
      } else {
        setTargetInstallment('');
        setTuitionPayNow(calcTuitionDue(showCollectModal));
      }
    }
  }, [showCollectModal, selectedInstallment]);

  useEffect(() => {
    if (showSetBusModal) {
      setBusFeeValue(showSetBusModal.transportTotalFee || 0);
    }
  }, [showSetBusModal]);

  useEffect(() => {
    if (showCollectModal && targetInstallment) {
      setTuitionPayNow(getInstallmentDue(showCollectModal, targetInstallment));
    } else if (showCollectModal) {
      setTuitionPayNow(calcTuitionDue(showCollectModal));
    }
  }, [targetInstallment, showCollectModal]);

  const handleCollectSubmit = () => {
    if (!showCollectModal) return;
    
    const sharedReceiptNo = `REC-${Date.now().toString().slice(-6)}`;
    const records: PaymentRecord[] = [];
    const now = new Date().toISOString().split('T')[0];

    if (tuitionPayNow > 0) {
      records.push({
        id: generateId(), 
        studentId: showCollectModal.id, 
        studentName: `${showCollectModal.firstName} ${showCollectModal.lastName}`,
        fatherName: showCollectModal.fatherName, 
        className: showCollectModal.targetClass, 
        section: showCollectModal.section,
        amount: tuitionPayNow, 
        mode: paymentMode, 
        feeType: 'Tuition', 
        date: now,
        installments: [targetInstallment || 'General Distribution'], 
        receiptNo: sharedReceiptNo
      });
    }

    if (transportPayNow > 0) {
      records.push({
        id: generateId(), 
        studentId: showCollectModal.id, 
        studentName: `${showCollectModal.firstName} ${showCollectModal.lastName}`,
        fatherName: showCollectModal.fatherName, 
        className: showCollectModal.targetClass, 
        section: showCollectModal.section,
        amount: transportPayNow, 
        mode: paymentMode, 
        feeType: 'Transportation', 
        date: now,
        installments: ['Transport'], 
        receiptNo: sharedReceiptNo
      });
    }

    if (records.length > 0) {
      onCollect(records);
    }
    setShowCollectModal(null);
  };

  const handleSetBusFeeSubmit = () => {
    if (showSetBusModal) {
      onUpdateStudent(showSetBusModal.id, { transportTotalFee: busFeeValue });
      setShowSetBusModal(null);
    }
  };

  const filterInputClass = "w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/30 outline-none transition-all";
  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";

  const availableInstallments = useMemo(() => {
    const config = feeStructures.filter(f => f.classId === selectedClass);
    const insts = config.flatMap(f => f.installments);
    const unique = Array.from(new Set(insts.map(i => i.name)));
    return unique.map(name => insts.find(i => i.name === name)).filter(Boolean) as any[];
  }, [selectedClass, feeStructures]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      <div className="flex bg-slate-200 p-1.5 rounded-[1.5rem] w-fit mx-auto border border-slate-300 shadow-inner">
        {(['All', 'Tuition', 'Transportation'] as FeeTypeFilter[]).map(type => (
          <button 
            key={type} 
            onClick={() => setFeeTypeFilter(type)}
            className={`px-10 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${feeTypeFilter === type ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:text-indigo-600'}`}
          >
            {type} Fees
          </button>
        ))}
      </div>

      <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-2xl grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
        <div className="space-y-1">
          <label className={labelClass}>Search Student</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input type="text" placeholder="Name or Adm No..." value={search} onChange={e => setSearch(e.target.value)} className={`${filterInputClass} pl-10`} />
          </div>
        </div>
        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Class' : 'Course'}</label>
          <select value={selectedClass} onChange={e => {setSelectedClass(e.target.value); setSelectedSection(''); setSelectedStream(''); setSelectedInstallment('');}} className={filterInputClass}>
            <option value="">All Units</option>
            {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Section' : 'Semester'}</label>
          <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className={filterInputClass} disabled={!selectedClass}>
            <option value="">All Sections</option>
            {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className={labelClass}>Installment</label>
          <select value={selectedInstallment} onChange={e => setSelectedInstallment(e.target.value)} className={filterInputClass} disabled={!selectedClass || feeTypeFilter === 'Transportation'}>
            <option value="">Full Due Cycle</option>
            {availableInstallments.map(i => <option key={i.name} value={i.name}>{i.name}</option>)}
          </select>
        </div>
        <button onClick={() => {setSearch(''); setSelectedClass(''); setSelectedSection(''); setSelectedInstallment(''); setSelectedStream('');}} className="h-[46px] text-xs font-black uppercase text-slate-500 hover:text-white transition-all">Reset</button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <th className="px-8 py-5">Sr No</th>
              <th className="px-8 py-5">Student Identity</th>
              <th className="px-8 py-5 text-center">Academic Unit</th>
              {feeTypeFilter !== 'Transportation' && <th className="px-8 py-5 text-indigo-600 text-right">Tuition Due</th>}
              {feeTypeFilter !== 'Tuition' && <th className="px-8 py-5 text-emerald-600 text-right">Transport Due</th>}
              <th className="px-8 py-5 text-red-600 text-right">Total Outstanding</th>
              <th className="px-8 py-5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map((s, idx) => {
              const tDue = selectedInstallment ? getInstallmentDue(s, selectedInstallment) : calcTuitionDue(s);
              const bDue = calcTransportDue(s);
              
              let totalToShow = 0;
              if (feeTypeFilter === 'Tuition') totalToShow = tDue;
              else if (feeTypeFilter === 'Transportation') totalToShow = bDue;
              else totalToShow = tDue + bDue;

              return (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 text-xs font-bold text-slate-400">{idx + 1}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-[10px] font-black">{s.firstName.charAt(0)}</div>
                      <div>
                        <span className="text-sm font-black text-slate-800 uppercase block leading-none mb-1.5">{s.firstName} {s.lastName}</span>
                        <span className="text-[9px] font-bold text-slate-400">ADM: {s.admissionNo}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-xs font-black text-slate-600 uppercase text-center">
                    {s.targetClass} • {s.section}
                    {s.stream && <p className="text-[9px] font-bold text-indigo-400">{s.stream}</p>}
                  </td>
                  {feeTypeFilter !== 'Transportation' && <td className="px-8 py-5 text-right font-bold text-indigo-600">{tDue === 0 ? 'PAID' : formatCurrency(tDue)}</td>}
                  {feeTypeFilter !== 'Tuition' && <td className="px-8 py-5 text-right font-bold text-emerald-600">
                    {s.transportTotalFee === 0 ? (
                      <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-amber-200">Not Set Yet</span>
                    ) : bDue === 0 ? 'PAID' : formatCurrency(bDue)}
                  </td>}
                  <td className="px-8 py-5 text-right"><span className="text-sm font-black text-red-600">{totalToShow === 0 ? 'CLEARED' : formatCurrency(totalToShow)}</span></td>
                  <td className="px-8 py-5">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => setShowSetBusModal(s)} className="p-2.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm" title="Set Bus Fee">
                        <Bus size={16} />
                      </button>
                      <button onClick={() => setShowCollectModal(s)} className="p-2.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm" title="Collect Fees">
                        <IndianRupee size={16} />
                      </button>
                      <button onClick={() => { window.open(`https://wa.me/${s.mobile.replace(/\D/g, '')}`, '_blank'); }} className="p-2.5 bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl transition-all shadow-sm">
                        <MessageSquare size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {showSetBusModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[600] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 border border-slate-200">
             <div className="bg-slate-950 p-8 text-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg"><Bus size={24} /></div>
                  <div><h3 className="text-lg font-black uppercase tracking-tight">TRANSPORTATION FEES</h3><p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Manual Fee Update</p></div>
                </div>
                <button onClick={() => setShowSetBusModal(null)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400"><X size={20} /></button>
             </div>
             <div className="p-10 space-y-6">
                <div className="space-y-2">
                   <label className={labelClass}>Annual Transportation Total</label>
                   <div className="relative">
                      <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input type="number" value={busFeeValue || ''} onChange={e => setBusFeeValue(Number(e.target.value))} className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-2xl font-black text-slate-800 outline-none focus:border-emerald-500" placeholder="0" />
                   </div>
                </div>
                <div className="flex gap-3 pt-4">
                   <button onClick={() => setShowSetBusModal(null)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl text-[11px] font-black uppercase">Cancel</button>
                   <button onClick={handleSetBusFeeSubmit} className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase shadow-lg shadow-emerald-200">Update Registry</button>
                </div>
             </div>
          </div>
        </div>
      )}

      {showCollectModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[500] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl flex flex-col max-h-[90vh] shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden border border-slate-200">
            <div className="bg-slate-950 p-8 text-white flex justify-between items-center shrink-0">
               <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-xl border-2 border-indigo-400">
                    {showCollectModal.photo ? <img src={showCollectModal.photo} className="w-full h-full object-cover rounded-2xl" /> : <User size={28} />}
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight leading-none">{showCollectModal.firstName} {showCollectModal.lastName}</h3>
                    <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-1.5">{showCollectModal.targetClass} • Sec: {showCollectModal.section}</p>
                  </div>
               </div>
               <button onClick={() => setShowCollectModal(null)} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 transition-all"><X size={20} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-12 no-scrollbar bg-white">
              {(feeTypeFilter === 'All' || feeTypeFilter === 'Tuition') && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-indigo-600"><Layers size={20} /><h4 className="text-xs font-black uppercase tracking-widest">Academic Tuition Fees</h4></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className={labelClass}>Target Slot</label>
                       <div className="space-y-2 max-h-40 overflow-y-auto pr-2 no-scrollbar">
                         <label className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${!targetInstallment ? 'bg-indigo-50 border-indigo-600 shadow-md' : 'bg-white border-slate-100 hover:border-slate-200'}`}>
                            <div className="flex items-center gap-3">
                              <input type="radio" checked={!targetInstallment} onChange={() => setTargetInstallment('')} className="w-4 h-4 text-indigo-600" />
                              <span className="text-[10px] font-black uppercase text-slate-700">Full Outstanding Balance</span>
                            </div>
                            <span className="text-xs font-black text-slate-600">{formatCurrency(calcTuitionDue(showCollectModal))}</span>
                         </label>
                         {feeStructures.filter(f => f.classId === showCollectModal.targetClass && (!f.stream || f.stream === showCollectModal.stream)).flatMap(f => f.installments).map(inst => {
                            const due = getInstallmentDue(showCollectModal, inst.name);
                            const isPaid = due <= 0;
                            return (
                              <label key={inst.name} className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${isPaid ? 'opacity-30 cursor-not-allowed bg-slate-50 border-transparent' : targetInstallment === inst.name ? 'bg-indigo-50 border-indigo-600 shadow-md' : 'bg-white border-slate-100 hover:border-slate-200'}`}>
                                <div className="flex items-center gap-3">
                                  <input type="radio" disabled={isPaid} checked={targetInstallment === inst.name} onChange={() => setTargetInstallment(inst.name)} className="w-4 h-4 text-indigo-600" />
                                  <span className="text-[10px] font-black uppercase text-slate-700">{inst.name}</span>
                                </div>
                                <span className="text-xs font-black text-slate-600">{isPaid ? 'PAID' : formatCurrency(due)}</span>
                              </label>
                            );
                         })}
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className={labelClass}>Deposit Tuition Now</label>
                       <div className="p-8 bg-indigo-50 rounded-[2rem] border border-indigo-100 flex flex-col items-center">
                          <div className="relative w-full">
                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-300" size={24} />
                            <input type="number" value={tuitionPayNow || ''} onChange={e => {
                               const maxTotal = calcTuitionDue(showCollectModal);
                               let val = Number(e.target.value); if (val > maxTotal) val = maxTotal; if (val < 0) val = 0; setTuitionPayNow(val);
                            }} className="w-full bg-white border-2 border-indigo-100 rounded-2xl pl-12 pr-4 py-5 text-3xl font-black text-slate-800 outline-none" placeholder="0" />
                          </div>
                          <p className="text-[9px] font-black text-slate-400 uppercase mt-4">Remaining Academic Balance: {formatCurrency(calcTuitionDue(showCollectModal))}</p>
                       </div>
                    </div>
                  </div>
                </div>
              )}
              {(feeTypeFilter === 'All' || feeTypeFilter === 'Transportation') && (
                <div className="space-y-6 pt-12 border-t border-slate-100">
                  <div className="flex items-center gap-3 text-emerald-600"><Bus size={20} /><h4 className="text-xs font-black uppercase tracking-widest">TRANSPORTATION FEES</h4></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                       <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 flex justify-between items-center">
                          <span className="text-[10px] font-black text-emerald-600 uppercase">Total Transportation Fees</span>
                          <span className="text-sm font-black text-emerald-800">{formatCurrency(showCollectModal.transportTotalFee)}</span>
                       </div>
                       <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                          <span className="text-[10px] font-black text-slate-400 uppercase">Registry Deposited</span>
                          <span className="text-sm font-black text-slate-700">{formatCurrency(showCollectModal.transportPaidAmount)}</span>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className={labelClass}>Deposit Transport Now</label>
                       <div className="p-8 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex flex-col items-center">
                          <div className="relative w-full">
                            <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-300" size={24} />
                            <input type="number" value={transportPayNow || ''} onChange={e => {
                               const max = calcTransportDue(showCollectModal);
                               let val = Number(e.target.value); if (val > max) val = max; if (val < 0) val = 0; setTransportPayNow(val);
                            }} className="w-full bg-white border-2 border-emerald-100 rounded-2xl pl-12 pr-4 py-5 text-3xl font-black text-slate-800 outline-none" placeholder="0" />
                          </div>
                          <p className="text-[9px] font-black text-slate-400 uppercase mt-4">Remaining Transportation: {formatCurrency(calcTransportDue(showCollectModal))}</p>
                       </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-12 border-t-2 border-slate-900/5">
                 <div className="bg-slate-950 rounded-[2.5rem] p-10 text-white space-y-10 shadow-2xl">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                       <div className="space-y-2">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center md:text-left">Consolidated Payment Total</p>
                          <p className="text-6xl font-black tracking-tighter text-white leading-none">{formatCurrency(tuitionPayNow + transportPayNow)}</p>
                       </div>
                       <div className="flex flex-col items-center md:items-end gap-3 w-full md:w-auto">
                          <p className={labelClass + " text-slate-400"}>Payment Instrument</p>
                          <div className="grid grid-cols-3 gap-2 w-full">
                             {['Cash', 'Cheque', 'UPI', 'Net Banking', 'Debit Card', 'Credit Card'].map(m => (
                               <button key={m} onClick={() => setPaymentMode(m as any)} className={`px-4 py-3 rounded-xl text-[9px] font-black uppercase transition-all border ${paymentMode === m ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-white/5 border-white/10 text-slate-500 hover:text-white'}`}>{m}</button>
                             ))}
                          </div>
                       </div>
                    </div>
                    <div className="flex gap-4">
                       <button onClick={() => setShowCollectModal(null)} className="flex-1 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-white/5 text-slate-500 hover:bg-white/10 border border-white/10 transition-all">Discard Entry</button>
                       <button onClick={handleCollectSubmit} disabled={(tuitionPayNow + transportPayNow) <= 0} className="flex-[2] py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl shadow-indigo-600/30 disabled:opacity-30 disabled:grayscale transition-all flex items-center justify-center gap-3">
                          <ShieldCheck size={20} /> Confirm & Commit Collection
                       </button>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentModule;
