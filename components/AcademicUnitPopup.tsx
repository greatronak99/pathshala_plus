
import React, { useState } from 'react';
import { X, Save, LayoutGrid, Info, BookOpen, Layers } from 'lucide-react';
import { ClassSection, AppMode } from '../types';
import { generateId } from '../utils/format';

interface AcademicUnitPopupProps {
  mode: AppMode;
  initialData?: ClassSection;
  onSave: (unit: ClassSection) => void;
  onClose: () => void;
}

const AcademicUnitPopup: React.FC<AcademicUnitPopupProps> = ({ mode, initialData, onSave, onClose }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [sections, setSections] = useState(initialData?.sections.join(', ') || '');
  const [subjects, setSubjects] = useState(initialData?.subjects.join(', ') || '');
  const [streams, setStreams] = useState(initialData?.streams?.join(', ') || '');
  const [optionalSubjects, setOptionalSubjects] = useState(initialData?.optionalSubjects.join(', ') || '');

  // Detect if stream field should be shown
  const isHigherSecondary = name.toLowerCase().includes('11') || 
                            name.toLowerCase().includes('12') || 
                            name.toLowerCase().includes('eleven') || 
                            name.toLowerCase().includes('twelve') || 
                            mode === 'college';

  const handleSave = () => {
    if (!name || !sections || !subjects) {
      alert("Grade Name, Divisions, and Mandatory Subjects are required.");
      return;
    }

    const cleanSplit = (str: string) => str.split(',').map(s => s.trim()).filter(Boolean);

    const unit: ClassSection = {
      id: initialData?.id || generateId(),
      name,
      sections: cleanSplit(sections),
      subjects: cleanSplit(subjects),
      optionalSubjects: cleanSplit(optionalSubjects),
      streams: isHigherSecondary && cleanSplit(streams).length > 0 ? cleanSplit(streams) : undefined
    };

    onSave(unit);
  };

  const labelStyle = "text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5 ml-1";
  const inputStyle = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all";

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[500] flex items-center justify-center p-6">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Fixed Header */}
        <div className="bg-slate-900 p-8 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg border border-white/10">
              <LayoutGrid size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight">{initialData ? 'Update' : 'Define'} Academic Unit</h3>
              <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mt-0.5">Structural Registry Entry</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
          <div className="space-y-1">
            <label className={labelStyle}>{mode === 'school' ? 'Grade Name (e.g. Class 10)' : 'Course Name (e.g. B.Tech)'}</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              className={inputStyle} 
              placeholder="Enter Name..."
            />
          </div>

          <div className="space-y-1">
            <label className={labelStyle}>Divisions / Sections (Comma Separated)</label>
            <div className="relative">
              <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
              <input 
                type="text" 
                value={sections} 
                onChange={e => setSections(e.target.value)} 
                className={`${inputStyle} pl-12`} 
                placeholder="A, B, C..."
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className={labelStyle}>Mandatory Subjects (Comma Separated)</label>
            <div className="relative">
              <BookOpen className="absolute left-4 top-4 text-slate-300" size={16} />
              <textarea 
                rows={3}
                value={subjects} 
                onChange={e => setSubjects(e.target.value)} 
                className={`${inputStyle} pl-12 resize-none pt-4`} 
                placeholder="English, Hindi, Math..."
              />
            </div>
          </div>

          {isHigherSecondary && (
            <div className="space-y-1 p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 animate-in slide-in-from-top-2">
              <label className={labelStyle + " text-indigo-500"}>Available Streams</label>
              <input 
                type="text" 
                value={streams} 
                onChange={e => setStreams(e.target.value)} 
                className={inputStyle + " bg-white"} 
                placeholder="Science, Commerce, Arts..."
              />
              <p className="text-[9px] font-bold text-indigo-400 uppercase mt-2 italic">Higher secondary unit detected. Stream configuration enabled.</p>
            </div>
          )}

          <div className="space-y-1">
            <label className={labelStyle}>Elective / Optional Subjects</label>
            <input 
              type="text" 
              value={optionalSubjects} 
              onChange={e => setOptionalSubjects(e.target.value)} 
              className={inputStyle} 
              placeholder="Computer, Physical Education..."
            />
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl flex gap-3 items-start border border-slate-100">
            <Info className="text-slate-400 shrink-0 mt-0.5" size={16} />
            <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed italic">
              Changes to academic units will reflect in the Admission and Promotion modules immediately.
            </p>
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4 shrink-0">
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all cursor-pointer"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save size={16} /> Commit Academic Unit
          </button>
        </div>
      </div>
    </div>
  );
};

export default AcademicUnitPopup;
