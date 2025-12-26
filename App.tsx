
import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import AdmissionForm from './components/AdmissionForm';
import StudentList from './components/StudentList';
import StudentDossier from './components/StudentDossier';
import PaymentModule from './components/PaymentModule';
import PaymentHistory, { LedgerFilters } from './components/PaymentHistory';
import StudentLedger from './components/StudentLedger';
import CommunicationModule from './components/CommunicationModule';
import PromotionModule from './components/PromotionModule';
import PaymentLedgerReport from './components/PaymentLedgerReport';
import ReceiptsModule from './components/ReceiptsModule';
import LatestReceipt from './components/LatestReceipt';
import FaceScanner from './components/FaceScanner';
import AcademicUnitPopup from './components/AcademicUnitPopup';
import FeeStructurePopup from './components/FeeStructurePopup';
import { INITIAL_STATE } from './constants';
import { AppState, Student, PaymentRecord, AppMode, Language, ClassSection, FeeStructure, FeeInstallment, ContextData, InstitutionSettings } from './types';
import { Save, ShieldCheck, Settings as SettingsIcon, IndianRupee, Landmark, Globe, Mail, Phone, MapPin, Plus, Trash2, Edit2, X, RotateCcw, LayoutGrid, Building2, MapPinned, Search, GraduationCap, AlertCircle, Calendar, Upload, Camera, Tags } from 'lucide-react';
import { generateId, formatCurrency } from './utils/format';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [receiptStudent, setReceiptStudent] = useState<Student | null>(null);
  const [ledgerStudent, setLedgerStudent] = useState<Student | null>(null);
  const [ledgerFilters, setLedgerFilters] = useState<LedgerFilters | null>(null);
  const [settingsTab, setSettingsTab] = useState<'institution' | 'classes' | 'fees'>('institution');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [isAcademicPopupOpen, setIsAcademicPopupOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<ClassSection | undefined>(undefined);

  const [isFeePopupOpen, setIsFeePopupOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<FeeStructure | undefined>(undefined);

  const [tempSettings, setTempSettings] = useState<InstitutionSettings>(state.contexts[state.mode][state.language].settings);

  useEffect(() => {
    setTempSettings(state.contexts[state.mode][state.language].settings);
  }, [state.mode, state.language]);

  const currentContext: ContextData = state.contexts[state.mode][state.language];

  const updateCurrentContext = (newData: Partial<ContextData>) => {
    setState(prev => ({
      ...prev,
      contexts: {
        ...prev.contexts,
        [prev.mode]: {
          ...prev.contexts[prev.mode],
          [prev.language]: {
            ...prev.contexts[prev.mode][prev.language],
            ...newData
          }
        }
      }
    }));
  };

  const handleUpdateStudent = (studentId: string, updates: Partial<Student>) => {
    const updatedStudents = currentContext.students.map(s => s.id === studentId ? { ...s, ...updates } : s);
    updateCurrentContext({ students: updatedStudents });
  };

  const handleSaveInstitutionSettings = () => {
    setState(prev => ({
      ...prev,
      contexts: {
        ...prev.contexts,
        [prev.mode]: {
          English: { ...prev.contexts[prev.mode].English, settings: tempSettings },
          Hindi: { ...prev.contexts[prev.mode].Hindi, settings: tempSettings }
        }
      }
    }));
    alert(`Institution Profile Committed Successfully.`);
  };

  const handleResetInstitutionSettings = () => {
    setTempSettings(state.contexts[state.mode][state.language].settings);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Logo size exceeds 2MB limit. Please upload a smaller image.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempSettings(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveStudent = (studentData: Student) => {
    const exists = currentContext.students.find(s => s.id === studentData.id);
    let studentToSave = { ...studentData };
    if (!exists) {
      const feeStructure = currentContext.fees.find(f => f.classId === studentData.targetClass && (!f.stream || f.stream === studentData.stream));
      if (feeStructure) {
        studentToSave.baseAcademicFee = feeStructure.baseFee;
        studentToSave.totalNetDue = feeStructure.baseFee;
        studentToSave.paidAmount = 0;
      }
    }
    const updatedStudents = exists ? currentContext.students.map(s => s.id === studentData.id ? studentToSave : s) : [...currentContext.students, studentToSave];
    updateCurrentContext({ students: updatedStudents });
    setActiveModule('view-student');
  };

  const handleCollectPaymentsBatch = (records: PaymentRecord[]) => {
    if (records.length === 0) return;
    
    const targetStudentId = records[0].studentId;
    
    const updatedStudents = currentContext.students.map(s => {
      if (s.id === targetStudentId) {
        let updatedStudent = { ...s };
        records.forEach(rec => {
          if (rec.feeType === 'Tuition') {
            updatedStudent.paidAmount += rec.amount;
          } else if (rec.feeType === 'Transportation') {
            updatedStudent.transportPaidAmount += rec.amount;
          }
        });
        return updatedStudent;
      }
      return s;
    });

    updateCurrentContext({ 
      students: updatedStudents, 
      payments: [...currentContext.payments, ...records] 
    });
  };

  const handlePromoteStudents = (studentIds: string[], dest: { class: string; section: string; stream?: string }) => {
    const updatedStudents = currentContext.students.map(s => studentIds.includes(s.id) ? { ...s, targetClass: dest.class, section: dest.section, stream: dest.stream || '', status: 'Active' as const } : s);
    updateCurrentContext({ students: updatedStudents });
    setActiveModule('view-student');
  };

  const handleScannerResult = (student: Student) => {
    setSelectedStudent(student);
    setActiveModule('view-dossier');
    setIsScannerOpen(false);
  };

  const handleOpenAcademicUnit = (unit?: ClassSection) => {
    setSelectedUnit(unit);
    setIsAcademicPopupOpen(true);
  };

  const handleSaveAcademicUnit = (unit: ClassSection) => {
    const exists = currentContext.classes.find(c => c.id === unit.id);
    const updatedClasses = exists ? currentContext.classes.map(c => c.id === unit.id ? unit : c) : [...currentContext.classes, unit];
    updateCurrentContext({ classes: updatedClasses });
    setIsAcademicPopupOpen(false);
  };

  const handleRemoveClass = (id: string) => confirm("Delete academic unit?") && updateCurrentContext({ classes: currentContext.classes.filter(c => c.id !== id) });

  const handleOpenFeePopup = (fee?: FeeStructure) => {
    setSelectedFee(fee);
    setIsFeePopupOpen(true);
  };

  const handleSaveFeeStructure = (fee: FeeStructure) => {
    const exists = currentContext.fees.find(f => f.id === fee.id);
    const updatedFees = exists ? currentContext.fees.map(f => f.id === fee.id ? fee : f) : [...currentContext.fees, fee];
    updateCurrentContext({ fees: updatedFees });
    setIsFeePopupOpen(false);
  };

  const handleRemoveFee = (id: string) => confirm("Delete fee profile?") && updateCurrentContext({ fees: currentContext.fees.filter(f => f.id !== id) });

  const registryLabelStyle = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";
  const registryInputStyle = "w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all";
  const primaryBtnClass = "px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-[11px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 border-none cursor-pointer";

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard students={currentContext.students} payments={currentContext.payments} onNavigate={(mod) => setActiveModule(mod)} />;
      case 'add-student': return <AdmissionForm mode={state.mode} classes={currentContext.classes} settings={currentContext.settings} onSave={handleSaveStudent} onCancel={() => setActiveModule('dashboard')} />;
      case 'view-student': return <StudentList mode={state.mode} students={currentContext.students} classes={currentContext.classes} actionType='view' onView={(s) => { setSelectedStudent(s); setActiveModule('view-dossier'); }} />;
      case 'view-dossier': return selectedStudent ? <StudentDossier student={selectedStudent} settings={currentContext.settings} onBack={() => { setSelectedStudent(null); setActiveModule('view-student'); }} /> : null;
      case 'update-student': return <StudentList mode={state.mode} students={currentContext.students} classes={currentContext.classes} actionType='edit' onEdit={(s) => { setSelectedStudent(s); setActiveModule('edit-form'); }} />;
      case 'edit-form': return <AdmissionForm mode={state.mode} classes={currentContext.classes} settings={currentContext.settings} initialData={selectedStudent || undefined} onSave={handleSaveStudent} onCancel={() => {setSelectedStudent(null); setActiveModule('update-student');}} />;
      case 'due-fees': case 'payment': return <PaymentModule mode={state.mode} students={currentContext.students} classes={currentContext.classes} feeStructures={currentContext.fees} onCollect={handleCollectPaymentsBatch} onUpdateStudent={handleUpdateStudent} />;
      case 'payment-history': return <PaymentHistory mode={state.mode} payments={currentContext.payments} students={currentContext.students} classes={currentContext.classes} onOpenLedger={(s) => setLedgerStudent(s)} onGenerateReport={(f) => setLedgerFilters(f)} />;
      case 'receipts': return <ReceiptsModule mode={state.mode} students={currentContext.students} payments={currentContext.payments} classes={currentContext.classes} onViewAdmission={(s) => setSelectedStudent(s)} onViewReceipt={(s) => setReceiptStudent(s)} />;
      case 'communication': return <CommunicationModule mode={state.mode} students={currentContext.students} classes={currentContext.classes} />;
      case 'promotion': return <PromotionModule mode={state.mode} students={currentContext.students} classes={currentContext.classes} feeStructures={currentContext.fees} onPromote={handlePromoteStudents} />;
      case 'settings':
        return (
          <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500 pb-24 no-scrollbar">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shadow-inner"><SettingsIcon size={28} /></div>
                <div>
                  <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Institution Control</h1>
                  <p className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em] mt-1">Registry Master Configuration</p>
                </div>
              </div>
              <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                <button onClick={() => setSettingsTab('institution')} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${settingsTab === 'institution' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><Landmark size={14} /> Institution</button>
                <button onClick={() => setSettingsTab('classes')} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${settingsTab === 'classes' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><LayoutGrid size={14} /> Academic Unit</button>
                <button onClick={() => setSettingsTab('fees')} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${settingsTab === 'fees' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500'}`}><IndianRupee size={14} /> Fees Matrix</button>
              </div>
            </div>

            {settingsTab === 'institution' && (
              <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-8 relative overflow-hidden">
                     <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3 text-indigo-600"><Building2 size={20} /><h3 className="text-sm font-black uppercase tracking-[0.2em]">Institutional Identity</h3></div>
                     </div>
                     <div className="space-y-6 relative z-10">
                        <div className="flex flex-col md:flex-row gap-8 items-center p-6 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                          <div className="w-32 h-32 bg-white rounded-2xl border border-slate-200 flex items-center justify-center overflow-hidden shadow-inner relative group">
                            {tempSettings.logo ? (
                              <img src={tempSettings.logo} alt="Institution Logo" className="w-full h-full object-contain" />
                            ) : (
                              <Camera className="text-slate-200" size={32} />
                            )}
                            <label className="absolute inset-0 bg-slate-900/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer text-white">
                              <Upload size={20} /><span className="text-[8px] font-black uppercase tracking-widest mt-1">Replace Logo</span>
                              <input type="file" ref={logoInputRef} className="hidden" accept="image/jpeg, image/png" onChange={handleLogoUpload} />
                            </label>
                          </div>
                          <div className="flex-1 space-y-3 text-center md:text-left">
                            <label className={registryLabelStyle}>Institution Logo</label>
                            <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed">Accepted: JPG, PNG • Max 2MB<br/>Recommended: Square Ratio</p>
                            <button onClick={() => logoInputRef.current?.click()} className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-950 hover:text-white transition-all shadow-sm">📤 Upload Logo</button>
                          </div>
                        </div>

                        <div className="space-y-1"><label className={registryLabelStyle}>Institution Name</label><input type="text" value={tempSettings.name} onChange={e => setTempSettings({...tempSettings, name: e.target.value})} className={registryInputStyle} /></div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1"><label className={registryLabelStyle}>Registration No</label><input type="text" value={tempSettings.registrationNo} onChange={e => setTempSettings({...tempSettings, registrationNo: e.target.value})} className={registryInputStyle} /></div>
                           <div className="space-y-1"><label className={registryLabelStyle}>Affiliation Code</label><input type="text" value={tempSettings.affiliationCode} onChange={e => setTempSettings({...tempSettings, affiliationCode: e.target.value})} className={registryInputStyle} /></div>
                        </div>
                        <div className="space-y-1"><label className={registryLabelStyle}>Academic Session</label><input type="text" value={tempSettings.academicSession} onChange={e => setTempSettings({...tempSettings, academicSession: e.target.value})} className={registryInputStyle} /></div>
                     </div>
                  </div>
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-8">
                     <div className="flex items-center gap-3 text-emerald-600 mb-2"><Globe size={20} /><h3 className="text-sm font-black uppercase tracking-[0.2em]">Communication Hub</h3></div>
                     <div className="space-y-5">
                        <div className="space-y-1"><label className={registryLabelStyle}>Email Address</label><div className="relative"><Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" /><input type="email" value={tempSettings.email} onChange={e => setTempSettings({...tempSettings, email: e.target.value})} className={`${registryInputStyle} pl-12`} /></div></div>
                        <div className="space-y-1"><label className={registryLabelStyle}>Contact Number</label><div className="relative"><Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" /><input type="text" value={tempSettings.phone} onChange={e => setTempSettings({...tempSettings, phone: e.target.value})} className={`${registryInputStyle} pl-12`} /></div></div>
                        <div className="space-y-1"><label className={registryLabelStyle}>Institutional Website</label><div className="relative"><Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" /><input type="text" value={tempSettings.website} onChange={e => setTempSettings({...tempSettings, website: e.target.value})} className={`${registryInputStyle} pl-12`} /></div></div>
                     </div>
                  </div>
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-6 md:col-span-2">
                     <div className="flex items-center gap-3 text-rose-600 mb-2"><MapPinned size={20} /><h3 className="text-sm font-black uppercase tracking-[0.2em]">Geographic Coordinates</h3></div>
                     <div className="space-y-1"><label className={registryLabelStyle}>Full Address</label><div className="relative"><MapPin size={18} className="absolute left-4 top-4 text-slate-300" /><textarea rows={3} value={tempSettings.address} onChange={e => setTempSettings({...tempSettings, address: e.target.value})} className={`${registryInputStyle} pl-12 pt-4 resize-none`} /></div></div>
                  </div>
                </div>
                <div className="flex justify-end gap-4"><button onClick={handleResetInstitutionSettings} className="px-8 py-4 bg-slate-100 text-slate-500 text-[11px] font-black uppercase rounded-2xl transition-all"><RotateCcw size={14} /> Discard</button><button onClick={handleSaveInstitutionSettings} className={primaryBtnClass}><Save size={16} /> Save Changes</button></div>
              </div>
            )}
            
            {settingsTab === 'classes' && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-4"><div><h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Academic Units</h2><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Structural Control</p></div><button onClick={() => handleOpenAcademicUnit()} className={primaryBtnClass}><Plus size={16} /> Add Unit</button></div>
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200"><tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]"><th className="px-8 py-5">Grade / Streams</th><th className="px-8 py-5">Divisions</th><th className="px-8 py-5">Subjects Registry</th><th className="px-8 py-5 text-center">Ops</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">{currentContext.classes.map((cls) => (
                      <tr key={cls.id} className="hover:bg-slate-50 transition-all">
                        <td className="px-8 py-6">
                          <p className="text-sm font-black text-slate-800 uppercase">{cls.name}</p>
                          {cls.streams && cls.streams.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {cls.streams.map(s => <span key={s} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[9px] font-black uppercase border border-indigo-100">{s}</span>)}
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-6"><div className="flex flex-wrap gap-1">{cls.sections.map(s => <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-bold uppercase">{s}</span>)}</div></td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap gap-1">
                              {cls.subjects.map(subj => <span key={subj} className="text-[10px] font-semibold text-slate-500 border border-slate-200 px-1.5 py-0.5 rounded">{subj}</span>)}
                            </div>
                            {cls.optionalSubjects && cls.optionalSubjects.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {cls.optionalSubjects.map(opt => <span key={opt} className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded uppercase">{opt}</span>)}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6"><div className="flex justify-center gap-3"><button onClick={() => handleOpenAcademicUnit(cls)} className="p-2 text-slate-400 hover:text-indigo-600 transition-all"><Edit2 size={18} /></button><button onClick={() => handleRemoveClass(cls.id)} className="p-2 text-slate-400 hover:text-red-500 transition-all"><Trash2 size={18} /></button></div></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </div>
            )}

            {settingsTab === 'fees' && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-center mb-4"><div><h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Fee Policy Matrix</h3><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Pricing Configuration Registry</p></div><button onClick={() => handleOpenFeePopup()} className={primaryBtnClass}><Plus size={16} /> Add Fee Policy</button></div>
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200"><tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]"><th className="px-8 py-5">Academic Unit</th><th className="px-8 py-5">Optional Details</th><th className="px-8 py-5">Aggregate Rate</th><th className="px-8 py-5 text-center">Installment Slots</th><th className="px-8 py-5 text-center">Ops</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">{currentContext.fees.map((fee) => (
                      <tr key={fee.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-6">
                           <p className="text-sm font-black uppercase text-slate-800">{fee.classId}</p>
                           {fee.stream && <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{fee.stream}</span>}
                        </td>
                        <td className="px-8 py-6">
                          {fee.optionalSubjectId ? (
                             <span className="px-3 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[9px] font-black uppercase tracking-widest">
                               <Tags size={10} className="inline mr-1" /> {fee.optionalSubjectId}
                             </span>
                          ) : (
                             <span className="text-[9px] font-bold text-slate-300 uppercase italic">Base Grade Fee</span>
                          )}
                        </td>
                        <td className="px-8 py-6 font-black text-indigo-600 text-lg">{formatCurrency(fee.baseFee)}</td>
                        <td className="px-8 py-6 text-center text-[10px] font-black bg-slate-50/50">{fee.installments.length} Active Slots</td>
                        <td className="px-8 py-6"><div className="flex justify-center gap-3"><button onClick={() => handleOpenFeePopup(fee)} className="p-2 text-slate-400 hover:text-indigo-600 transition-all"><Edit2 size={18} /></button><button onClick={() => handleRemoveFee(fee.id)} className="p-2 text-slate-400 hover:text-red-500 transition-all"><Trash2 size={18} /></button></div></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      default: return <Dashboard students={currentContext.students} payments={currentContext.payments} onNavigate={(mod) => setActiveModule(mod)} />;
    }
  };

  return (
    <Layout activeModule={activeModule} setActiveModule={setActiveModule} mode={state.mode} setMode={(m) => setState(prev => ({ ...prev, mode: m }))} language={state.language.toLowerCase() as any} setLanguage={(lang) => setState(prev => ({ ...prev, language: lang === 'english' ? 'English' : 'Hindi' }))} settings={currentContext.settings} onOpenScanner={() => setIsScannerOpen(true)}>
      {renderModule()}
      {isScannerOpen && <FaceScanner students={currentContext.students} onResult={handleScannerResult} onClose={() => { setIsScannerOpen(false); setActiveModule('dashboard'); }} />}
      {receiptStudent && <LatestReceipt student={receiptStudent} allPayments={currentContext.payments} settings={currentContext.settings} onClose={() => setReceiptStudent(null)} />}
      {ledgerStudent && <StudentLedger student={ledgerStudent} payments={currentContext.payments} settings={currentContext.settings} feeStructures={currentContext.fees} onClose={() => setLedgerStudent(null)} />}
      {ledgerFilters && <PaymentLedgerReport filters={ledgerFilters} payments={currentContext.payments} students={currentContext.students} settings={currentContext.settings} onClose={() => setLedgerFilters(null)} />}
      
      {/* 🚀 CONFIGURATION MODALS */}
      {isAcademicPopupOpen && (
        <AcademicUnitPopup 
          mode={state.mode}
          initialData={selectedUnit} 
          onSave={handleSaveAcademicUnit} 
          onClose={() => setIsAcademicPopupOpen(false)} 
        />
      )}
      {isFeePopupOpen && (
        <FeeStructurePopup 
          classes={currentContext.classes}
          initialData={selectedFee}
          onSave={handleSaveFeeStructure}
          onClose={() => setIsFeePopupOpen(false)}
        />
      )}
    </Layout>
  );
};

export default App;
