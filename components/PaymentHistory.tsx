
import React, { useState, useMemo } from 'react';
import { Search, BookOpen, FileText, X, User } from 'lucide-react';
import { Student, PaymentRecord, AppMode, ClassSection } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface PaymentHistoryProps {
  mode: AppMode;
  payments: PaymentRecord[];
  students: Student[];
  classes: ClassSection[];
  onOpenLedger: (student: Student) => void;
  onGenerateReport: (filters: LedgerFilters) => void;
}

export interface LedgerFilters {
  fromDate: string;
  toDate: string;
  classId: string;
  section: string;
  stream: string;
}

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const PaymentHistory: React.FC<PaymentHistoryProps> = ({ mode, payments, students, classes, onOpenLedger, onGenerateReport }) => {
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState<LedgerFilters>({
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
    classId: '',
    section: '',
    stream: ''
  });

  // --- LOGIC: AGGREGATE DISTINCT BASE CLASS NAMES ---
  const uniqueClassNames = useMemo(() => {
    const bases = classes.map(c => getBaseName(c.name));
    return Array.from(new Set(bases)).sort();
  }, [classes]);

  // --- LOGIC: AGGREGATE STREAMS & SECTIONS FOR ALL MATCHING BASE NAMES ---
  const getAvailableOptions = (cName: string) => {
    const matching = classes.filter(c => getBaseName(c.name) === cName);
    const sections = Array.from(new Set(matching.flatMap(c => c.sections || []))).sort();
    const streams = Array.from(new Set(matching.flatMap(c => {
      const explicit = c.streams || [];
      const original = c.name;
      const base = getBaseName(original);
      if (original !== base) {
        const extracted = original.replace(base, '').trim();
        if (extracted) return [...explicit, extracted];
      }
      return explicit;
    }))).sort();
    return { sections, streams };
  };

  const currentOptions = useMemo(() => getAvailableOptions(selectedClass), [selectedClass, classes]);
  const reportOptions = useMemo(() => getAvailableOptions(filters.classId), [filters.classId, classes]);

  const studentSummaries = useMemo(() => {
    const studentIdsWithPayments = Array.from(new Set(payments.map(p => p.studentId)));
    const summaries = studentIdsWithPayments.map(sid => {
      const student = students.find(s => s.id === sid);
      const studentPayments = payments.filter(p => p.studentId === sid);
      const totalPaid = studentPayments.reduce((sum, p) => sum + p.amount, 0);
      const lastPaymentDate = studentPayments.sort((a, b) => b.date.localeCompare(a.date))[0]?.date;
      return { student, totalPaid, lastPaymentDate, transactionCount: studentPayments.length };
    }).filter(item => item.student !== undefined);

    return summaries.filter(item => {
      const s = item.student!;
      const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
      const matchesSearch = fullName.includes(search.toLowerCase()) || 
                            (s.admissionNo && s.admissionNo.toLowerCase().includes(search.toLowerCase()));
      const matchesClass = selectedClass ? s.targetClass === selectedClass : true;
      const matchesSection = selectedSection ? s.section === selectedSection : true;
      return matchesSearch && matchesClass && matchesSection;
    });
  }, [payments, students, search, selectedClass, selectedSection]);

  const isStreamVisible = (cId: string, streams: string[]) => 
    cId.includes('11') || cId.includes('12') || mode === 'college' || streams.length > 0;

  const filterInputClass = "bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/30 outline-none transition-all";
  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!filters.fromDate || !filters.toDate) return alert("From and To dates are required.");
    onGenerateReport(filters);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Payment Summary Registry</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Student-Wise Aggregate View</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
          <FileText size={16} /> Extract Payment Ledger
        </button>
      </div>

      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
        <div className="space-y-1"><label className={labelClass}>Search Student</label><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} /><input type="text" placeholder="Name or Adm No..." value={search} onChange={e => setSearch(e.target.value)} className={`${filterInputClass} w-full pl-10`} /></div></div>
        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Class' : 'Course'}</label>
          <select value={selectedClass} onChange={e => { setSelectedClass(e.target.value); setSelectedSection(''); }} className={`${filterInputClass} w-full`}>
            <option value="">All Classes</option>
            {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Section' : 'Semester'}</label>
          <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className={`${filterInputClass} w-full`} disabled={!selectedClass}>
            <option value="">All Sections</option>
            {currentOptions.sections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <button onClick={() => {setSearch(''); setSelectedClass(''); setSelectedSection('');}} className="px-6 py-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-colors">Reset Filters</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <th className="px-6 py-4">Sr No</th>
              <th className="px-6 py-4">Student Identity</th>
              <th className="px-6 py-4">Academic Unit</th>
              <th className="px-6 py-4 text-center">Receipts</th>
              <th className="px-6 py-4 text-emerald-600">Total Paid</th>
              <th className="px-6 py-4">Last Payment</th>
              <th className="px-6 py-4 text-center">Full Ledger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {studentSummaries.map((item, idx) => {
              const s = item.student!;
              return (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-xs font-bold text-slate-400">{idx + 1}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-[10px] font-black uppercase">{s.firstName.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-black text-slate-800 uppercase leading-none">{s.firstName} {s.lastName}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-1">{s.admissionNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-black text-slate-700 uppercase leading-none">{s.targetClass} • {s.section}</p>
                    {s.stream && <p className="text-[9px] font-bold text-indigo-500 uppercase mt-1">{s.stream}</p>}
                  </td>
                  <td className="px-6 py-4 text-center"><span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[9px] font-black uppercase">{item.transactionCount} Rec.</span></td>
                  <td className="px-6 py-4 text-sm font-black text-emerald-600">{formatCurrency(item.totalPaid)}</td>
                  <td className="px-6 py-4 text-xs font-medium text-slate-500">{formatDate(item.lastPaymentDate)}</td>
                  <td className="px-6 py-4 text-center"><button onClick={() => onOpenLedger(s)} className="p-2.5 bg-slate-100 text-slate-600 hover:bg-slate-900 hover:text-white rounded-xl transition-all shadow-sm"><BookOpen size={18} /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[250] flex items-center justify-center p-6">
          <form onSubmit={handleGenerate} className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
              <div className="flex items-center gap-4"><FileText className="text-indigo-400" size={24} /><div><h3 className="text-lg font-black uppercase tracking-tight">Extract Payment Ledger</h3><p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Configuration Panel</p></div></div>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all"><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">From Date</label><input type="date" required value={filters.fromDate} onChange={e => setFilters({...filters, fromDate: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20" /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">To Date</label><input type="date" required value={filters.toDate} onChange={e => setFilters({...filters, toDate: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20" /></div>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Class / Course</label>
                  <select value={filters.classId} onChange={e => setFilters({...filters, classId: e.target.value, section: '', stream: ''})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20">
                    <option value="">All Classes</option>
                    {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Section</label><select disabled={!filters.classId} value={filters.section} onChange={e => setFilters({...filters, section: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"><option value="">All Sections</option>{reportOptions.sections.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                  {filters.classId && isStreamVisible(filters.classId, reportOptions.streams) && (
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stream</label><select value={filters.stream} onChange={e => setFilters({...filters, stream: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20"><option value="">All Streams</option>{reportOptions.streams.map(st => <option key={st} value={st}>{st}</option>)}</select></div>
                  )}
                </div>
              </div>
              <div className="flex gap-4 pt-4"><button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button><button type="submit" className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all">Generate Ledger</button></div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default PaymentHistory;
