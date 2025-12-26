
import React, { useState, useMemo } from 'react';
import { Search, ChevronRight, CheckCircle2, AlertCircle, X, GraduationCap, Users } from 'lucide-react';
import { Student, AppMode, ClassSection, FeeStructure } from '../types';
import { formatCurrency } from '../utils/format';

interface PromotionModuleProps {
  mode: AppMode;
  students: Student[];
  classes: ClassSection[];
  feeStructures: FeeStructure[];
  onPromote: (studentIds: string[], destination: { class: string; section: string; stream?: string }) => void;
}

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const PromotionModule: React.FC<PromotionModuleProps> = ({ mode, students, classes, feeStructures, onPromote }) => {
  const [sourceClass, setSourceClass] = useState('');
  const [sourceSection, setSourceSection] = useState('');
  const [sourceStream, setSourceStream] = useState('');
  const [search, setSearch] = useState('');

  const [destClass, setDestClass] = useState('');
  const [destSection, setDestSection] = useState('');
  const [destStream, setDestStream] = useState('');

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [dueAlertQueue, setDueAlertQueue] = useState<Student[]>([]);
  const [currentAlertStudent, setCurrentAlertStudent] = useState<Student | null>(null);

  // --- LOGIC: AGGREGATE DISTINCT BASE CLASS NAMES ---
  const uniqueClassNames = useMemo(() => {
    const bases = classes.map(c => getBaseName(c.name));
    return Array.from(new Set(bases)).sort();
  }, [classes]);

  // --- LOGIC: AGGREGATE STREAMS & SECTIONS FOR SOURCE ---
  const sourceConfigs = useMemo(() => {
    if (!sourceClass) return [];
    return classes.filter(c => getBaseName(c.name) === sourceClass);
  }, [sourceClass, classes]);

  const availableSourceSections = useMemo(() => {
    const sections = sourceConfigs.flatMap(c => c.sections || []);
    return Array.from(new Set(sections)).sort();
  }, [sourceConfigs]);

  const availableSourceStreams = useMemo(() => {
    const streams = sourceConfigs.flatMap(c => {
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
  }, [sourceConfigs]);

  // --- LOGIC: AGGREGATE STREAMS & SECTIONS FOR DESTINATION ---
  const destConfigs = useMemo(() => {
    if (!destClass) return [];
    return classes.filter(c => getBaseName(c.name) === destClass);
  }, [destClass, classes]);

  const availableDestSections = useMemo(() => {
    const sections = destConfigs.flatMap(c => c.sections || []);
    return Array.from(new Set(sections)).sort();
  }, [destConfigs]);

  const availableDestStreams = useMemo(() => {
    const streams = destConfigs.flatMap(c => {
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
  }, [destConfigs]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesClass = sourceClass ? s.targetClass === sourceClass : true;
      const matchesSection = sourceSection ? s.section === sourceSection : true;
      const matchesStream = sourceStream ? s.stream === sourceStream : true;
      const matchesSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(search.toLowerCase()) || 
                            s.admissionNo.toLowerCase().includes(search.toLowerCase());
      return matchesClass && matchesSection && matchesStream && matchesSearch;
    });
  }, [students, sourceClass, sourceSection, sourceStream, search]);

  const isStreamVisible = (className: string, streams: string[]) => 
    className.includes('11') || className.includes('12') || mode === 'college' || streams.length > 0;

  const toggleSelectAll = (checked: boolean) => {
    if (checked) setSelectedIds(new Set(filteredStudents.map(s => s.id)));
    else setSelectedIds(new Set());
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handlePromoteClick = () => {
    if (selectedIds.size === 0) return alert("Please select at least one student.");
    if (!destClass || !destSection) return alert("Please select a destination class and section.");
    const selectedStudents = students.filter(s => selectedIds.has(s.id));
    const withDues = selectedStudents.filter(s => (s.totalNetDue - s.paidAmount) > 0);
    if (withDues.length > 0) {
      setDueAlertQueue(withDues);
      setCurrentAlertStudent(withDues[0]);
    } else {
      finalizePromotion(Array.from(selectedIds));
    }
  };

  const finalizePromotion = (ids: string[]) => {
    onPromote(ids, {
      class: destClass,
      section: destSection,
      stream: destStream
    });
    setSelectedIds(new Set());
    setSourceClass('');
    setDestClass('');
  };

  const handleAlertPromoteAnyway = () => {
    if (!currentAlertStudent) return;
    const remaining = dueAlertQueue.slice(1);
    if (remaining.length > 0) {
      setDueAlertQueue(remaining);
      setCurrentAlertStudent(remaining[0]);
    } else {
      finalizePromotion(Array.from(selectedIds));
      setDueAlertQueue([]);
      setCurrentAlertStudent(null);
    }
  };

  const handleAlertCancel = () => {
    setDueAlertQueue([]);
    setCurrentAlertStudent(null);
  };

  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";
  const filterInputClass = "w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/30 outline-none transition-all";
  const destInputClass = "w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl space-y-8">
        <div className="flex items-center gap-4 border-b border-slate-800 pb-6">
           <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400">
              <Users size={24} />
           </div>
           <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight">Academic Promotion Hub</h2>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Select Source & Destination Coordinates</p>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Academic Source</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={labelClass}>Current Class</label>
                <select value={sourceClass} onChange={e => {setSourceClass(e.target.value); setSourceSection(''); setSourceStream('');}} className={filterInputClass}>
                  <option value="">All Classes</option>
                  {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className={labelClass}>Current Section</label>
                <select value={sourceSection} onChange={e => setSourceSection(e.target.value)} className={filterInputClass} disabled={!sourceClass}>
                  <option value="">All Sections</option>
                  {availableSourceSections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {isStreamVisible(sourceClass, availableSourceStreams) && (
                <div className="col-span-2 space-y-1">
                  <label className={labelClass}>Stream</label>
                  <select value={sourceStream} onChange={e => setSourceStream(e.target.value)} className={filterInputClass}>
                    <option value="">All Streams</option>
                    {availableSourceStreams.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              )}
              <div className="col-span-2 space-y-1">
                <label className={labelClass}>Quick Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input type="text" placeholder="Filter current list..." value={search} onChange={e => setSearch(e.target.value)} className={`${filterInputClass} pl-10`} />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 bg-slate-800/30 p-8 rounded-3xl border border-slate-700/50">
            <h3 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">Upgrade Destination</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={labelClass}>Promote To Class</label>
                <select value={destClass} onChange={e => {setDestClass(e.target.value); setDestSection(''); setDestStream('');}} className={destInputClass}>
                  <option value="">Select Destination</option>
                  {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className={labelClass}>New Section</label>
                <select value={destSection} onChange={e => setDestSection(e.target.value)} className={destInputClass} disabled={!destClass}>
                  <option value="">Select Section</option>
                  {availableDestSections.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {isStreamVisible(destClass, availableDestStreams) && (
                <div className="col-span-2 space-y-1">
                  <label className={labelClass}>New Stream</label>
                  <select value={destStream} onChange={e => setDestStream(e.target.value)} className={destInputClass}>
                    <option value="">Select Stream</option>
                    {availableDestStreams.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <th className="px-8 py-5 w-20">
                <input 
                  type="checkbox" 
                  checked={selectedIds.size === filteredStudents.length && filteredStudents.length > 0}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                />
              </th>
              <th className="px-8 py-5">Sr No</th>
              <th className="px-8 py-5">Student Name</th>
              <th className="px-8 py-5">Father Name</th>
              <th className="px-8 py-5">Fees Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map((s) => {
              const due = s.totalNetDue - s.paidAmount;
              return (
                <tr key={s.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.has(s.id) ? 'bg-indigo-50/30' : ''}`}>
                  <td className="px-8 py-5">
                    <input 
                      type="checkbox" 
                      checked={selectedIds.has(s.id)}
                      onChange={() => toggleSelect(s.id)}
                      className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                    />
                  </td>
                  <td className="px-8 py-5 text-xs font-bold text-slate-400">{s.srNo}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-[10px] font-black uppercase">
                        {s.firstName.charAt(0)}
                      </div>
                      <span className="text-sm font-black text-slate-800 uppercase">{s.firstName} {s.lastName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-semibold text-slate-600 uppercase">{s.fatherName}</td>
                  <td className="px-8 py-5">
                    <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${due > 0 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                      {due > 0 ? `Dues: ${formatCurrency(due)}` : 'Fees Cleared'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-lg">
        <div className="flex items-center gap-4 pl-4">
           <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
           <p className="text-sm font-black text-slate-800 uppercase tracking-tight">
             Selected: <span className="text-indigo-600">{selectedIds.size} Students</span>
           </p>
        </div>
        <button 
          onClick={handlePromoteClick}
          disabled={selectedIds.size === 0 || !destClass || !destSection}
          className="px-10 py-4 bg-slate-950 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-black transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-xl shadow-slate-200"
        >
          Promote Selected Students <ChevronRight size={16} />
        </button>
      </div>

      {currentAlertStudent && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[500] flex items-center justify-center p-6">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="bg-red-600 p-10 text-white text-center">
              <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={40} className="text-white" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Unpaid Dues Detected</h3>
              <p className="text-red-100 text-xs font-bold uppercase tracking-widest">Pending liability must be acknowledged</p>
            </div>
            <div className="p-10 space-y-8">
              <div className="space-y-4 text-center">
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Student Name</p>
                   <p className="text-xl font-black text-slate-800 uppercase">{currentAlertStudent.firstName} {currentAlertStudent.lastName}</p>
                </div>
                <div className="p-6 bg-red-50 rounded-3xl border-2 border-red-100">
                   <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Due Amount</p>
                   <p className="text-3xl font-black text-red-600">{formatCurrency(currentAlertStudent.totalNetDue - currentAlertStudent.paidAmount)}</p>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <button onClick={handleAlertPromoteAnyway} className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-all">
                  <CheckCircle2 size={16} /> Promote Anyway
                </button>
                <button onClick={handleAlertCancel} className="w-full py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all">
                  <X size={16} /> Cancel Promotion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromotionModule;
