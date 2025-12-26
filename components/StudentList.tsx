
import React, { useState, useMemo } from 'react';
import { Eye, Edit2, Search, Filter, X, Phone, MessageSquare } from 'lucide-react';
import { Student, AppMode, ClassSection } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface StudentListProps {
  mode: AppMode;
  students: Student[];
  classes: ClassSection[];
  onView?: (student: Student) => void;
  onEdit?: (student: Student) => void;
  actionType: 'view' | 'edit';
}

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const StudentList: React.FC<StudentListProps> = ({ mode, students, classes, onView, onEdit, actionType }) => {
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

  const filteredStudents = students.filter(s => {
    const matchesSearch = (s.firstName + ' ' + s.lastName).toLowerCase().includes(search.toLowerCase()) || 
                          s.admissionNo.toLowerCase().includes(search.toLowerCase());
    const matchesClass = selectedClass ? s.targetClass === selectedClass : true;
    const matchesSection = selectedSection ? s.section === selectedSection : true;
    const matchesStream = selectedStream ? s.stream === selectedStream : true;
    return matchesSearch && matchesClass && matchesSection && matchesStream;
  });

  const isStreamVisible = useMemo(() => {
    if (!selectedClass) return false;
    return selectedClass.includes('11') || selectedClass.includes('12') || mode === 'college' || availableStreams.length > 0;
  }, [selectedClass, mode, availableStreams]);

  const filterInputClass = "w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-sm font-medium text-white placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all";
  const labelClass = "text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1";

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-xl flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px] space-y-1">
          <label className={labelClass}>Search Student</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Name or Admission No..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className={`${filterInputClass} pl-10`}
            />
          </div>
        </div>
        
        <div className="w-44 space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Class' : 'Course'}</label>
          <select 
            value={selectedClass} 
            onChange={e => {setSelectedClass(e.target.value); setSelectedSection(''); setSelectedStream('');}}
            className={filterInputClass}
          >
            <option value="" className="bg-slate-900 text-white">All Academic Units</option>
            {uniqueClassNames.map(name => <option key={name} value={name} className="bg-slate-900 text-white">{name}</option>)}
          </select>
        </div>

        <div className="w-44 space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Section' : 'Semester'}</label>
          <select 
            value={selectedSection} 
            onChange={e => setSelectedSection(e.target.value)}
            className={filterInputClass}
            disabled={!selectedClass}
          >
            <option value="" className="bg-slate-900 text-white">All Sections</option>
            {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {isStreamVisible && (
          <div className="w-44 space-y-1">
            <label className={labelClass}>Stream</label>
            <select 
              value={selectedStream} 
              onChange={e => setSelectedStream(e.target.value)}
              className={filterInputClass}
            >
              <option value="" className="bg-slate-900 text-white">All Streams</option>
              {availableStreams.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        )}

        <button 
          onClick={() => {setSearch(''); setSelectedClass(''); setSelectedSection(''); setSelectedStream('');}}
          className="px-6 py-2 text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-colors"
        >
          Reset Filter
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200">
              <th className="px-6 py-4">SR No</th>
              <th className="px-6 py-4">Student Name</th>
              <th className="px-6 py-4">Father Name</th>
              <th className="px-6 py-4">Class/Course</th>
              <th className="px-6 py-4">Fee Status</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map((s) => {
              const due = s.totalNetDue - s.paidAmount;
              const statusClass = due <= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700';
              return (
                <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-sm font-medium text-slate-500">{s.srNo}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
                        {s.firstName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{s.firstName} {s.lastName}</p>
                        <p className="text-[10px] text-slate-400 font-mono tracking-tighter">{s.admissionNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{s.fatherName}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">{s.targetClass}</span> - {s.section}
                    {s.stream && <p className="text-[10px] text-slate-400 italic font-medium">{s.stream}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${statusClass}`}>
                      {due <= 0 ? 'Fully Paid' : `Due: ₹${due}`}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      {actionType === 'view' ? (
                        <button onClick={() => onView?.(s)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Eye size={18} /></button>
                      ) : (
                        <button onClick={() => onEdit?.(s)} className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"><Edit2 size={18} /></button>
                      )}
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

export default StudentList;
