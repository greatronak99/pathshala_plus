
import React, { useState, useMemo } from 'react';
import { Search, FileText, Receipt, Filter, Smartphone, User, Bus, Layers } from 'lucide-react';
import { Student, AppMode, ClassSection, PaymentRecord } from '../types';
import { formatCurrency } from '../utils/format';

interface ReceiptsModuleProps {
  mode: AppMode;
  students: Student[];
  payments: PaymentRecord[];
  classes: ClassSection[];
  onViewAdmission: (student: Student) => void;
  onViewReceipt: (student: Student) => void;
}

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const ReceiptsModule: React.FC<ReceiptsModuleProps> = ({ mode, students, payments, classes, onViewAdmission, onViewReceipt }) => {
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStream, setSelectedStream] = useState('');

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

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      const matchesSearch = fullName.includes(search.toLowerCase()) || 
                            s.admissionNo.toLowerCase().includes(search.toLowerCase());
      const matchesClass = selectedClass ? s.targetClass === selectedClass : true;
      const matchesSection = selectedSection ? s.section === selectedSection : true;
      const matchesStream = selectedStream ? s.stream === selectedStream : true;
      return matchesSearch && matchesClass && matchesSection && matchesStream;
    }).sort((a, b) => {
      const aUnset = a.transportTotalFee === 0;
      const bUnset = b.transportTotalFee === 0;
      if (aUnset && !bUnset) return -1;
      if (!aUnset && bUnset) return 1;
      return 0;
    });
  }, [students, search, selectedClass, selectedSection, selectedStream]);

  const isStreamVisible = useMemo(() => {
    if (!selectedClass) return false;
    return selectedClass.includes('11') || selectedClass.includes('12') || mode === 'college' || availableStreams.length > 0;
  }, [selectedClass, mode, availableStreams]);

  const filterInputClass = "bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/30 outline-none transition-all";
  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Receipt Hub</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Registry Document Extraction</p>
        </div>
      </div>

      <div className="bg-slate-900 p-8 rounded-[2rem] border border-slate-800 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
        <div className="space-y-1">
          <label className={labelClass}>Search Student</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Name or Adm No..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className={`${filterInputClass} w-full pl-10`}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Class' : 'Course'}</label>
          <select 
            value={selectedClass} 
            onChange={e => { setSelectedClass(e.target.value); setSelectedSection(''); setSelectedStream(''); }} 
            className={`${filterInputClass} w-full`}
          >
            <option value="">All Classes</option>
            {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Section' : 'Semester'}</label>
          <select 
            value={selectedSection} 
            onChange={e => setSelectedSection(e.target.value)} 
            className={`${filterInputClass} w-full`}
            disabled={!selectedClass}
          >
            <option value="">All Sections</option>
            {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {isStreamVisible && (
          <div className="space-y-1 animate-in slide-in-from-left-2">
            <label className={labelClass}>Stream</label>
            <select 
              value={selectedStream} 
              onChange={e => setSelectedStream(e.target.value)} 
              className={`${filterInputClass} w-full`}
            >
              <option value="">All Streams</option>
              {availableStreams.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <th className="px-8 py-6">Sr No</th>
              <th className="px-8 py-6">Identity</th>
              <th className="px-8 py-6">Academic Unit</th>
              <th className="px-8 py-6 text-right">Tuition Due</th>
              <th className="px-8 py-6 text-right">Transport Due</th>
              <th className="px-8 py-6 text-right">Outstanding</th>
              <th className="px-8 py-6 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map((s, idx) => {
              const tDue = Math.max(0, s.totalNetDue - s.paidAmount);
              const bDue = Math.max(0, s.transportTotalFee - s.transportPaidAmount);
              const totalDue = tDue + bDue;
              const hasNoPayments = payments.filter(p => p.studentId === s.id).length === 0;

              return (
                <tr key={s.id} className={`hover:bg-slate-50 transition-colors group h-24 ${s.transportTotalFee === 0 ? 'bg-amber-50/40' : ''}`}>
                  <td className="px-8 py-6 text-xs font-bold text-slate-400">{idx + 1}</td>
                  <td className="px-8 py-6">
                    <div>
                      <p className="text-sm font-black text-slate-800 uppercase leading-none mb-1.5">{s.firstName} {s.lastName}</p>
                      <p className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">ADM: {s.admissionNo}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-black text-slate-700 uppercase tracking-tighter leading-none">
                      {s.targetClass} • {s.section}
                    </p>
                    {s.stream && <p className="text-[9px] font-bold text-indigo-500 uppercase">{s.stream}</p>}
                  </td>
                  <td className="px-8 py-6 text-right font-black text-sm">
                    <span className={tDue <= 0 ? 'text-emerald-500' : 'text-slate-700'}>{tDue <= 0 ? 'PAID' : formatCurrency(tDue)}</span>
                  </td>
                  <td className="px-8 py-6 text-right font-black text-sm">
                    {s.transportTotalFee === 0 ? (
                      <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-amber-300 animate-pulse shadow-sm">NOT SET YET</span>
                    ) : (
                      <span className={bDue <= 0 ? 'text-emerald-500' : 'text-slate-700'}>{bDue <= 0 ? 'PAID' : formatCurrency(bDue)}</span>
                    )}
                  </td>
                  <td className="px-8 py-6 text-right font-black text-sm text-slate-800">
                    {formatCurrency(totalDue)}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => onViewReceipt(s)}
                        className={`p-3 rounded-2xl transition-all shadow-sm ${hasNoPayments ? 'bg-slate-100 text-slate-400 grayscale cursor-help' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white'}`}
                        title={hasNoPayments ? "No payments to display" : "Latest Transaction Receipt"}
                      >
                        <Receipt size={18} />
                      </button>
                      <button 
                        onClick={() => onViewAdmission(s)}
                        className="p-3 bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white rounded-2xl transition-all shadow-sm"
                        title="Admission Dossier"
                      >
                        <FileText size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReceiptsModule;
