
import React, { useState } from 'react';
import { Search, Phone, MessageSquare, X, User, Smartphone } from 'lucide-react';
import { Student, AppMode, ClassSection } from '../types';

interface CommunicationModuleProps {
  mode: AppMode;
  students: Student[];
  classes: ClassSection[];
}

const CommunicationModule: React.FC<CommunicationModuleProps> = ({ mode, students, classes }) => {
  // --- Filter State ---
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStream, setSelectedStream] = useState('');

  // --- Modal State ---
  const [showContactModal, setShowContactModal] = useState<{ student: Student; type: 'whatsapp' | 'call' } | null>(null);

  // --- Logic: Filtering ---
  const filteredStudents = students.filter(s => {
    const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(search.toLowerCase()) || 
                          s.admissionNo.toLowerCase().includes(search.toLowerCase());
    const matchesClass = selectedClass ? s.targetClass === selectedClass : true;
    const matchesSection = selectedSection ? s.section === selectedSection : true;
    const matchesStream = selectedStream ? s.stream === selectedStream : true;
    return matchesSearch && matchesClass && matchesSection && matchesStream;
  });

  const isStreamVisible = selectedClass.includes('11') || selectedClass.includes('12') || mode === 'college';

  // --- Outreach Handlers ---
  const openWhatsApp = (num: string) => {
    const cleanNum = num.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanNum}`, '_blank');
  };

  const openDialer = (num: string) => {
    window.location.href = `tel:${num}`;
  };

  // --- Styling ---
  const filterInputClass = "w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500/30 outline-none transition-all";
  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* 🧭 FILTER PANEL */}
      <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
        <div className="space-y-1">
          <label className={labelClass}>Search Student</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Name or Adm No..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className={`${filterInputClass} pl-10`}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Class' : 'Course'}</label>
          <select 
            value={selectedClass} 
            onChange={e => { setSelectedClass(e.target.value); setSelectedSection(''); setSelectedStream(''); }} 
            className={filterInputClass}
          >
            <option value="">Select Class</option>
            {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className={labelClass}>{mode === 'school' ? 'Section' : 'Semester'}</label>
          <select 
            value={selectedSection} 
            onChange={e => setSelectedSection(e.target.value)} 
            className={filterInputClass}
            disabled={!selectedClass}
          >
            <option value="">Select Option</option>
            {classes.find(c => c.name === selectedClass)?.sections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {isStreamVisible && (
          <div className="space-y-1 animate-in slide-in-from-left-2">
            <label className={labelClass}>Stream</label>
            <select 
              value={selectedStream} 
              onChange={e => setSelectedStream(e.target.value)} 
              className={filterInputClass}
            >
              <option value="">All Streams</option>
              {classes.find(c => c.name === selectedClass)?.streams?.map(st => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* 📋 STUDENT LIST TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              <th className="px-8 py-5">Sr No</th>
              <th className="px-8 py-5">Student Name</th>
              <th className="px-8 py-5">Father Name</th>
              <th className="px-8 py-5">Class</th>
              <th className="px-8 py-5">Section</th>
              <th className="px-8 py-5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map((s, idx) => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-8 py-5 text-xs font-bold text-slate-400">{idx + 1}</td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-white text-[10px] font-black">
                      {s.firstName.charAt(0)}
                    </div>
                    <span className="text-sm font-black text-slate-800 uppercase">{s.firstName} {s.lastName}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-sm font-semibold text-slate-600 uppercase">{s.fatherName}</td>
                <td className="px-8 py-5">
                   <p className="text-xs font-black text-slate-800 uppercase">{s.targetClass}</p>
                   {s.stream && <p className="text-[9px] font-bold text-indigo-500 uppercase">{s.stream}</p>}
                </td>
                <td className="px-8 py-5 text-xs font-bold text-slate-500">{s.section}</td>
                <td className="px-8 py-5">
                  <div className="flex justify-center gap-2">
                    <button 
                      onClick={() => setShowContactModal({ student: s, type: 'whatsapp' })}
                      className="p-3 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm"
                      title="WhatsApp Outreach"
                    >
                      <MessageSquare size={18} />
                    </button>
                    <button 
                      onClick={() => setShowContactModal({ student: s, type: 'call' })}
                      className="p-3 bg-sky-50 text-sky-600 hover:bg-sky-600 hover:text-white rounded-xl transition-all shadow-sm"
                      title="Direct Voice Call"
                    >
                      <Phone size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredStudents.length === 0 && (
          <div className="p-20 text-center text-slate-400 uppercase text-xs font-black tracking-widest">
            No students found matching current filters
          </div>
        )}
      </div>

      {/* 📱 OUTREACH MODAL (Shared Logic from Payment Module) */}
      {showContactModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[250] flex items-center justify-center p-6">
          <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center border border-slate-700 shadow-xl overflow-hidden">
                  {showContactModal.student.photo ? (
                    <img src={showContactModal.student.photo} className="w-full h-full object-cover" />
                  ) : (
                    <User size={28} className="text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight">{showContactModal.student.firstName} {showContactModal.student.lastName}</h3>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                    {showContactModal.student.targetClass} • {showContactModal.student.section}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowContactModal(null)} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all">
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <div className="p-8 space-y-4 bg-slate-50">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">
                Select contact for {showContactModal.type === 'whatsapp' ? 'WhatsApp Message' : 'Voice Call'}
              </p>

              {/* Father Contact */}
              {showContactModal.student.fatherContact && (
                <div className="p-5 rounded-2xl bg-white border border-slate-100 flex items-center justify-between shadow-sm">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Father</p>
                    <p className="text-sm font-black text-slate-800">{showContactModal.student.fatherName}</p>
                    <p className="text-xs text-slate-500 font-medium">{showContactModal.student.fatherContact}</p>
                  </div>
                  {showContactModal.type === 'whatsapp' ? (
                    <button 
                      onClick={() => openWhatsApp(showContactModal.student.fatherContact)}
                      className="p-3 bg-emerald-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-200"
                    >
                      <MessageSquare size={18} />
                    </button>
                  ) : (
                    <button 
                      onClick={() => openDialer(showContactModal.student.fatherContact)}
                      className="p-3 bg-sky-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-sky-200"
                    >
                      <Phone size={18} />
                    </button>
                  )}
                </div>
              )}

              {/* Mother Contact */}
              {showContactModal.student.motherContact && (
                <div className="p-5 rounded-2xl bg-white border border-slate-100 flex items-center justify-between shadow-sm">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mother</p>
                    <p className="text-sm font-black text-slate-800">{showContactModal.student.motherName}</p>
                    <p className="text-xs text-slate-500 font-medium">{showContactModal.student.motherContact}</p>
                  </div>
                  {showContactModal.type === 'whatsapp' ? (
                    <button 
                      onClick={() => openWhatsApp(showContactModal.student.motherContact)}
                      className="p-3 bg-emerald-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-200"
                    >
                      <MessageSquare size={18} />
                    </button>
                  ) : (
                    <button 
                      onClick={() => openDialer(showContactModal.student.motherContact)}
                      className="p-3 bg-sky-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-sky-200"
                    >
                      <Phone size={18} />
                    </button>
                  )}
                </div>
              )}

              {/* Guardian Contact */}
              {showContactModal.student.guardianContact && (
                <div className="p-5 rounded-2xl bg-white border border-slate-100 flex items-center justify-between shadow-sm">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Guardian ({showContactModal.student.guardianRelation})</p>
                    <p className="text-sm font-black text-slate-800">{showContactModal.student.guardianName}</p>
                    <p className="text-xs text-slate-500 font-medium">{showContactModal.student.guardianContact}</p>
                  </div>
                  {showContactModal.type === 'whatsapp' ? (
                    <button 
                      onClick={() => openWhatsApp(showContactModal.student.guardianContact)}
                      className="p-3 bg-emerald-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-200"
                    >
                      <MessageSquare size={18} />
                    </button>
                  ) : (
                    <button 
                      onClick={() => openDialer(showContactModal.student.guardianContact)}
                      className="p-3 bg-sky-500 text-white rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-sky-200"
                    >
                      <Phone size={18} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunicationModule;
