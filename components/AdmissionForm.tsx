
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Camera, Save, Trash2, Upload, X, MapPin, Users, GraduationCap, ShieldCheck, FileText, Heart, Info, Landmark, History, ShieldAlert, BookOpen, Bus, CreditCard, Tag, CheckSquare, Square, Tags } from 'lucide-react';
import { Student, AppMode, ClassSection, InstitutionSettings } from '../types';
import { generateId } from '../utils/format';

interface AdmissionFormProps {
  mode: AppMode;
  classes: ClassSection[];
  settings: InstitutionSettings;
  initialData?: Student;
  onSave: (student: Student) => void;
  onCancel: () => void;
}

const getBaseName = (name: string) => 
  name.replace(/\s*(Science|Commerce|Arts|Math|Bio|Agri|Medical|Non-Medical|Biology|PCM|PCB|Maths)\s*/gi, '').trim();

const SectionTitle: React.FC<{ icon: React.ElementType, children: React.ReactNode }> = ({ icon: Icon, children }) => (
  <h3 className="flex items-center gap-2 text-sm font-black text-indigo-700 uppercase tracking-widest mb-6 pb-2 border-b-2 border-indigo-50 pt-10 first:pt-0">
    <Icon size={18} /> {children}
  </h3>
);

const SubHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 mt-2 flex items-center gap-2">
    <div className="w-8 h-px bg-slate-200"></div> {children}
  </h4>
);

const AdmissionForm: React.FC<AdmissionFormProps> = ({ mode, classes, settings, initialData, onSave, onCancel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<Student>>(initialData || {
    id: generateId(),
    srNo: `SR-${Math.floor(Math.random() * 9000) + 1000}`,
    admissionNo: `ADM-${Math.floor(Math.random() * 90000) + 10000}`,
    formNo: '',
    registryDate: new Date().toISOString().split('T')[0],
    applicationType: 'New Admission',
    academicSession: settings.academicSession || '2025–26',
    medium: 'English',
    gender: 'Male',
    photo: null,
    firstName: '',
    lastName: '',
    dob: '',
    bloodGroup: '',
    nationality: 'Indian',
    aadhaarNo: '',
    religion: '',
    category: 'General',
    annualIncome: '',
    minorityStatus: false,
    targetClass: '',
    section: '',
    stream: '',
    rollNo: '',
    prevAcademicStatus: 'Pass',
    fatherName: '',
    fatherContact: '',
    fatherOccupation: '',
    motherName: '',
    motherContact: '',
    motherOccupation: '',
    guardianName: '',
    guardianContact: '',
    guardianRelation: '',
    guardianAddress: '',
    mobile: '',
    altContact: '',
    resAddress: '',
    corrAddress: '',
    pincode: '',
    state: 'Rajasthan',
    district: '',
    prevInstitution: '',
    lastGrade: '',
    maxMarks: '',
    obtMarks: '',
    resultProfile: '',
    adminRemarks: '',
    selectedOptionalSubjects: [],
    status: 'Active',
    baseAcademicFee: 0,
    institutionalDiscount: 0,
    scholarship: 0,
    carryForwardDues: 0,
    arrears: 0,
    paidAmount: 0,
    totalNetDue: 0,
    transportTotalFee: 0,
    transportPaidAmount: 0
  });

  const [useResidentialAsCorr, setUseResidentialAsCorr] = useState(false);

  // --- LOGIC: AGGREGATE DISTINCT BASE CLASS NAMES ---
  const uniqueClassNames = useMemo(() => {
    const bases = classes.map(c => getBaseName(c.name));
    return Array.from(new Set(bases)).sort();
  }, [classes]);

  // --- LOGIC: AGGREGATE SECTIONS/STREAMS/OPTIONALS FOR ALL MATCHING BASE NAMES ---
  const matchingClassConfigs = useMemo(() => {
    if (!formData.targetClass) return [];
    return classes.filter(c => getBaseName(c.name) === formData.targetClass);
  }, [formData.targetClass, classes]);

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

  // --- CRITICAL FIX: Optional subjects must be filtered by selected stream ---
  const availableOptionals = useMemo(() => {
    if (!formData.targetClass) return [];
    
    let configs = matchingClassConfigs;

    // If a stream is selected, we filter the configurations down to that stream only
    if (formData.stream) {
      const lowerStream = formData.stream.toLowerCase();
      configs = matchingClassConfigs.filter(c => {
        const namePart = c.name.toLowerCase().replace(formData.targetClass!.toLowerCase(), '').trim();
        const nameMatches = namePart === lowerStream || namePart.includes(lowerStream);
        const explicitMatches = c.streams?.some(s => s.toLowerCase() === lowerStream);
        return nameMatches || explicitMatches;
      });
    }

    const optionals = configs.flatMap(c => c.optionalSubjects || []);
    return Array.from(new Set(optionals)).sort();
  }, [formData.targetClass, formData.stream, matchingClassConfigs]);

  const isHigherSecondary = useMemo(() => {
    const name = formData.targetClass?.toLowerCase() || '';
    return name.includes('11') || name.includes('12') || mode === 'college' || availableStreams.length > 0;
  }, [formData.targetClass, mode, availableStreams]);

  useEffect(() => {
    if (useResidentialAsCorr) {
      setFormData(prev => ({ ...prev, corrAddress: prev.resAddress }));
    }
  }, [useResidentialAsCorr, formData.resAddress]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : (type === 'number' ? Number(value) : value);
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setFormData(prev => ({ 
      ...prev, 
      targetClass: value, 
      section: '', 
      stream: '', 
      selectedOptionalSubjects: [] 
    }));
  };

  const toggleOptionalSubject = (subj: string) => {
    setFormData(prev => {
      const current = prev.selectedOptionalSubjects || [];
      const updated = current.includes(subj) ? current.filter(s => s !== subj) : [...current, subj];
      return { ...prev, selectedOptionalSubjects: updated };
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) return alert("Photo size exceeds 2MB limit.");
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, photo: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData.firstName || !formData.lastName || !formData.targetClass || !formData.fatherName || !formData.mobile) {
      alert("Essential fields required: First Name, Last Name, Class, Father Name, and Mobile.");
      return;
    }
    
    const totalDue = (formData.baseAcademicFee || 0) + 
                     (formData.carryForwardDues || 0) + 
                     (formData.arrears || 0) - 
                     (formData.institutionalDiscount || 0) - 
                     (formData.scholarship || 0);

    onSave({ ...formData, totalNetDue: totalDue } as Student);
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none transition-all";
  const labelClass = "text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1.5 ml-1";

  return (
    <div className="max-w-6xl mx-auto bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl overflow-hidden mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700 no-scrollbar">
      
      {/* 🏫 MASTER HEADER */}
      <div className="bg-slate-950 px-10 py-12 text-white border-b border-slate-800">
        <div className="flex flex-col items-center text-center gap-6">
          <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center p-1 shadow-2xl overflow-hidden">
            {settings.logo ? (
              <img src={settings.logo} alt="Institution Logo" className="w-full h-full object-contain" />
            ) : (
              <ShieldCheck className="text-slate-200" size={48} />
            )}
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-black uppercase tracking-tight leading-none">{settings.name}</h2>
            <p className="text-indigo-400 text-xs font-black uppercase tracking-[0.3em]">{settings.address}</p>
            <div className="flex justify-center gap-x-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">
              <span>CONTACT: {settings.phone}</span>
              <span className="text-slate-700">•</span>
              <span>EMAIL: {settings.email}</span>
            </div>
            <div className="pt-4">
              <div className="inline-block px-8 py-2 bg-indigo-600 rounded-xl text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/20">
                SESSION: {settings.academicSession}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-10 space-y-12">
        
        {/* SECTION 1: REGISTRY COORDINATES */}
        <section>
          <SectionTitle icon={Landmark}>Registry Coordinates</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-1"><label className={labelClass}>SR Number</label><input type="text" value={formData.srNo} readOnly className={`${inputClass} bg-slate-100 cursor-not-allowed`} /></div>
            <div className="space-y-1"><label className={labelClass}>Admission No</label><input type="text" value={formData.admissionNo} readOnly className={`${inputClass} bg-slate-100 cursor-not-allowed`} /></div>
            <div className="space-y-1"><label className={labelClass}>Form No</label><input type="text" name="formNo" value={formData.formNo} onChange={handleChange} className={inputClass} placeholder="Enter Manual Form No" /></div>
            <div className="space-y-1"><label className={labelClass}>Registry Date</label><input type="date" name="registryDate" value={formData.registryDate} onChange={handleChange} className={inputClass} /></div>
          </div>
        </section>

        {/* SECTION 2: PERSONAL DOSSIER */}
        <section>
          <SectionTitle icon={Heart}>Personal Dossier</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:row-span-2 flex flex-col items-center justify-start p-6 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
               <label className={labelClass + " mb-4"}>Upload Photo</label>
              <div className="w-40 h-40 bg-white border-2 border-indigo-50 shadow-2xl rounded-2xl flex items-center justify-center text-slate-200 overflow-hidden relative group">
                {formData.photo ? <img src={formData.photo} alt="Student" className="w-full h-full object-cover" /> : <Camera size={56} />}
                <label className="absolute inset-0 bg-indigo-600/90 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer text-white backdrop-blur-sm">
                   <Upload size={28} />
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </label>
              </div>
            </div>
            <div className="space-y-1"><label className={labelClass}>First Name *</label><input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1"><label className={labelClass}>Last Name *</label><input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1"><label className={labelClass}>Date of Birth *</label><input type="date" name="dob" value={formData.dob} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1">
              <label className={labelClass}>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className={inputClass}>
                <option value="Male">Male</option><option value="Female">Female</option>
              </select>
            </div>
            <div className="space-y-1"><label className={labelClass}>Blood Group</label><input type="text" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} className={inputClass} placeholder="e.g. O+" /></div>
            <div className="space-y-1"><label className={labelClass}>Nationality</label><input type="text" name="nationality" value={formData.nationality} onChange={handleChange} className={inputClass} /></div>
          </div>
        </section>

        {/* SECTION 3: IDENTITY & SOCIO */}
        <section>
          <SectionTitle icon={ShieldCheck}>Identity & Socio-Economic Status</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-1"><label className={labelClass}>Aadhaar Card No</label><input type="text" name="aadhaarNo" value={formData.aadhaarNo} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1"><label className={labelClass}>Religion</label><input type="text" name="religion" value={formData.religion} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1">
              <label className={labelClass}>Category</label>
              <select name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                <option value="General">General</option><option value="OBC">OBC</option><option value="SC">SC</option><option value="ST">ST</option><option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-1"><label className={labelClass}>Family Annual Income</label><input type="text" name="annualIncome" value={formData.annualIncome} onChange={handleChange} className={inputClass} /></div>
            <div className="col-span-1 flex items-center gap-3 pt-4 pl-1">
               <input type="checkbox" name="minorityStatus" checked={formData.minorityStatus} onChange={handleChange} className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
               <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Minority Status Authorized</label>
            </div>
          </div>
        </section>

        {/* SECTION 4: PARENTAL & GUARDIAN PROFILES */}
        <section>
          <SectionTitle icon={Users}>Parental & Guardian Profiles</SectionTitle>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="space-y-4 p-8 bg-slate-50/50 rounded-3xl border border-slate-100">
              <SubHeader>Father's Information</SubHeader>
              <div className="space-y-4">
                <div className="space-y-1"><label className={labelClass}>Full Name *</label><input type="text" name="fatherName" value={formData.fatherName} onChange={handleChange} className={inputClass} /></div>
                <div className="space-y-1"><label className={labelClass}>Contact Number</label><input type="text" name="fatherContact" value={formData.fatherContact} onChange={handleChange} className={inputClass} /></div>
                <div className="space-y-1"><label className={labelClass}>Occupation</label><input type="text" name="fatherOccupation" value={formData.fatherOccupation} onChange={handleChange} className={inputClass} /></div>
              </div>
            </div>
            <div className="space-y-4 p-8 bg-slate-50/50 rounded-3xl border border-slate-100">
              <SubHeader>Mother's Information</SubHeader>
              <div className="space-y-4">
                <div className="space-y-1"><label className={labelClass}>Full Name</label><input type="text" name="motherName" value={formData.motherName} onChange={handleChange} className={inputClass} /></div>
                <div className="space-y-1"><label className={labelClass}>Contact Number</label><input type="text" name="motherContact" value={formData.motherContact} onChange={handleChange} className={inputClass} /></div>
                <div className="space-y-1"><label className={labelClass}>Occupation</label><input type="text" name="motherOccupation" value={formData.motherOccupation} onChange={handleChange} className={inputClass} /></div>
              </div>
            </div>
            <div className="space-y-4 p-8 bg-slate-50/50 rounded-3xl border border-slate-100">
              <SubHeader>Guardian Information</SubHeader>
              <div className="space-y-4">
                <div className="space-y-1"><label className={labelClass}>Guardian Name</label><input type="text" name="guardianName" value={formData.guardianName} onChange={handleChange} className={inputClass} /></div>
                <div className="space-y-1"><label className={labelClass}>Guardian Relation</label><input type="text" name="guardianRelation" value={formData.guardianRelation} onChange={handleChange} className={inputClass} /></div>
                <div className="space-y-1"><label className={labelClass}>Contact No</label><input type="text" name="guardianContact" value={formData.guardianContact} onChange={handleChange} className={inputClass} /></div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: CONTACT & ADDRESS HUB */}
        <section>
          <SectionTitle icon={MapPin}>Contact & Address Hub</SectionTitle>
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-1"><label className={labelClass}>Primary Mobile *</label><input type="text" name="mobile" value={formData.mobile} onChange={handleChange} className={`${inputClass} font-black text-indigo-600`} /></div>
               <div className="space-y-1"><label className={labelClass}>Alternate Contact</label><input type="text" name="altContact" value={formData.altContact} onChange={handleChange} className={inputClass} /></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-4">
                <div className="space-y-1"><label className={labelClass}>Residential Address</label><textarea name="resAddress" value={formData.resAddress} onChange={handleChange} className={`${inputClass} h-24 pt-3 resize-none`} placeholder="Permanent residency details..." /></div>
                <div className="flex items-center gap-3 pl-1">
                   <input type="checkbox" checked={useResidentialAsCorr} onChange={e => setUseResidentialAsCorr(e.target.checked)} className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Same as Correspondence</label>
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-1"><label className={labelClass}>Correspondence Address</label><textarea name="corrAddress" value={formData.corrAddress} onChange={handleChange} disabled={useResidentialAsCorr} className={`${inputClass} h-24 pt-3 resize-none ${useResidentialAsCorr ? 'bg-slate-100 opacity-60' : ''}`} placeholder="Mailing details..." /></div>
                <div className="grid grid-cols-3 gap-4">
                   <div className="space-y-1"><label className={labelClass}>District</label><input type="text" name="district" value={formData.district} onChange={handleChange} className={inputClass} /></div>
                   <div className="space-y-1"><label className={labelClass}>State</label><input type="text" name="state" value={formData.state} onChange={handleChange} className={inputClass} /></div>
                   <div className="space-y-1"><label className={labelClass}>Pincode</label><input type="text" name="pincode" value={formData.pincode} onChange={handleChange} className={inputClass} /></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: ACADEMIC PLACEMENT */}
        <section>
          <SectionTitle icon={GraduationCap}>Academic Placement</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <label className={labelClass}>Target Class *</label>
              <select name="targetClass" value={formData.targetClass} onChange={handleClassChange} className={inputClass}>
                <option value="">Select Class</option>
                {uniqueClassNames.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className={labelClass}>Section</label>
              <select name="section" value={formData.section} onChange={handleChange} className={inputClass}>
                <option value="">Select Section</option>
                {availableSections.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {isHigherSecondary && (
              <div className="space-y-1 animate-in slide-in-from-top-2">
                <label className={labelClass}>Stream</label>
                <select name="stream" value={formData.stream} onChange={handleChange} className={inputClass}>
                  <option value="">Select Stream</option>
                  {availableStreams.map(st => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
            )}
            <div className="space-y-1"><label className={labelClass}>Roll Number</label><input type="text" name="rollNo" value={formData.rollNo} onChange={handleChange} className={inputClass} /></div>
          </div>
        </section>

        {/* SECTION 6.5: ELECTIVE PATH & SPECIALIZATION */}
        {availableOptionals.length > 0 && (
          <section className="animate-in fade-in slide-in-from-top-4">
            <SectionTitle icon={Tag}>Elective Path & Specialization</SectionTitle>
            <div className="p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100">
               <SubHeader>Select Authorized Optional Subjects</SubHeader>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {availableOptionals.map(subj => {
                    const isSelected = formData.selectedOptionalSubjects?.includes(subj);
                    return (
                      <button 
                        key={subj} 
                        type="button"
                        onClick={() => toggleOptionalSubject(subj)}
                        className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left ${
                          isSelected 
                            ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-md shadow-indigo-100' 
                            : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        {isSelected ? <CheckSquare size={18} className="shrink-0" /> : <Square size={18} className="shrink-0" />}
                        <span className="text-[11px] font-black uppercase tracking-tight">{subj}</span>
                      </button>
                    );
                  })}
               </div>
            </div>
          </section>
        )}

        {/* SECTION 7: HISTORICAL CREDENTIALS */}
        <section>
          <SectionTitle icon={History}>Historical Credentials</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2 space-y-1"><label className={labelClass}>Previous Institution</label><input type="text" name="prevInstitution" value={formData.prevInstitution} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1"><label className={labelClass}>Last Grade Attended</label><input type="text" name="lastGrade" value={formData.lastGrade} onChange={handleChange} className={inputClass} /></div>
            <div className="space-y-1">
              <label className={labelClass}>Prev Status</label>
              <select name="prevAcademicStatus" value={formData.prevAcademicStatus} onChange={handleChange} className={inputClass}>
                <option value="Pass">Pass</option><option value="Fail">Fail</option><option value="Appearing">Appearing</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4 md:col-span-2">
              <div className="space-y-1"><label className={labelClass}>Max Marks</label><input type="text" name="maxMarks" value={formData.maxMarks} onChange={handleChange} className={inputClass} /></div>
              <div className="space-y-1"><label className={labelClass}>Obtained Marks</label><input type="text" name="obtMarks" value={formData.obtMarks} onChange={handleChange} className={inputClass} /></div>
            </div>
            <div className="md:col-span-2 space-y-1"><label className={labelClass}>Result Profile / Percentage</label><input type="text" name="resultProfile" value={formData.resultProfile} onChange={handleChange} className={inputClass} /></div>
          </div>
        </section>

        {/* SECTION 8: FINANCIAL ONBOARDING */}
        <section>
          <SectionTitle icon={CreditCard}>Financial Onboarding Registry</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
             <div className="space-y-1"><label className={labelClass}>Base Academic Fee</label><div className="relative"><Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} /><input type="number" name="baseAcademicFee" value={formData.baseAcademicFee || ''} onChange={handleChange} className={`${inputClass} pl-9 font-black text-indigo-600`} /></div></div>
             <div className="space-y-1"><label className={labelClass}>Institutional Discount</label><input type="number" name="institutionalDiscount" value={formData.institutionalDiscount || ''} onChange={handleChange} className={inputClass} /></div>
             <div className="space-y-1"><label className={labelClass}>Scholarship Applied</label><input type="number" name="scholarship" value={formData.scholarship || ''} onChange={handleChange} className={inputClass} /></div>
             <div className="space-y-1">
                <label className={labelClass}>Annual Bus Fee</label>
                <div className="relative"><Bus className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input type="number" name="transportTotalFee" value={formData.transportTotalFee || ''} onChange={handleChange} className={`${inputClass} pl-10`} /></div>
              </div>
          </div>
        </section>

        {/* SECTION 9: ADMIN REMARKS */}
        <section>
          <SectionTitle icon={Info}>Administrative Notes</SectionTitle>
          <div className="space-y-1"><label className={labelClass}>Admin Remarks</label><textarea name="adminRemarks" value={formData.adminRemarks} onChange={handleChange} className={`${inputClass} h-24 pt-3 resize-none`} placeholder="Internal registry notes..." /></div>
        </section>

        <div className="flex items-center justify-end gap-6 pt-12 border-t border-slate-100">
          <button onClick={onCancel} className="px-10 py-4 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-black uppercase rounded-2xl border border-slate-200 transition-all flex items-center gap-2"><Trash2 size={18} /> Discard</button>
          <button onClick={handleSave} className="px-12 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black uppercase rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center gap-3"><Save size={18} /> Commit Student Profile</button>
        </div>
      </div>
    </div>
  );
};

export default AdmissionForm;
