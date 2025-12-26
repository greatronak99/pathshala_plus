
import React from 'react';
import { User, Mail, Phone, MapPin, Printer, ArrowLeft, GraduationCap, ShieldCheck, Heart, Users, Landmark, FileText, Info } from 'lucide-react';
import { Student, InstitutionSettings } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface StudentDossierProps {
  student: Student;
  settings: InstitutionSettings;
  onBack: () => void;
}

const StudentDossier: React.FC<StudentDossierProps> = ({ student, settings, onBack }) => {
  const DataRow = ({ label, value, fullWidth = false }: { label: string, value: string | number | boolean, fullWidth?: boolean }) => {
    let displayValue = value === true ? 'Yes' : value === false ? 'No' : value;
    return (
      <div className={`py-2 border-b border-slate-100 flex justify-between gap-4 ${fullWidth ? 'flex-col sm:flex-row' : ''}`}>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
        <span className={`text-sm font-semibold text-slate-800 ${fullWidth ? 'text-left' : 'text-right'}`}>{displayValue || 'N/A'}</span>
      </div>
    );
  };

  const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <h3 className="flex items-center gap-2 text-indigo-600 font-bold uppercase tracking-widest text-xs border-b border-indigo-50 pb-2 mb-6">
      <Icon size={16} /> {title}
    </h3>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Action Bar */}
      <div className="flex justify-between items-center no-print">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold uppercase text-[10px] tracking-widest transition-colors">
          <ArrowLeft size={16} /> Back to Registry
        </button>
        <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 shadow-lg transition-all">
          <Printer size={16} /> Print Full Dossier
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden print:border-0 print:shadow-none">
        {/* Header Strip */}
        <div className="bg-slate-950 p-10 text-white relative">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start relative z-10">
            <div className="w-40 h-40 rounded-2xl bg-white p-1 shadow-2xl overflow-hidden border-4 border-slate-800">
              {student.photo ? (
                <img src={student.photo} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                  <User size={64} />
                </div>
              )}
            </div>
            
            <div className="flex-1 text-center md:text-left space-y-4">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight uppercase">{student.firstName} {student.lastName}</h1>
                <p className="text-indigo-400 font-bold tracking-[0.2em] text-xs uppercase mt-1">
                  Admission ID: {student.admissionNo} • SR No: {student.srNo}
                </p>
              </div>
              
              <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                <span className="px-4 py-1.5 bg-slate-800 rounded-full text-[10px] font-bold uppercase border border-slate-700">
                  {student.targetClass} {student.stream ? `(${student.stream})` : ''}
                </span>
                <span className="px-4 py-1.5 bg-indigo-900/50 rounded-full text-[10px] font-bold uppercase border border-indigo-500/30">
                  Section/Sem: {student.section}
                </span>
                <span className="px-4 py-1.5 bg-emerald-900/50 rounded-full text-[10px] font-bold uppercase border border-emerald-500/30 text-emerald-400">
                  Status: {student.status || 'Active'}
                </span>
                <span className="px-4 py-1.5 bg-indigo-600 rounded-full text-[10px] font-bold uppercase shadow-lg shadow-indigo-500/20">
                  Roll: {student.rollNo}
                </span>
              </div>

              <div className="flex flex-wrap gap-6 text-sm text-slate-400 font-medium justify-center md:justify-start">
                <span className="flex items-center gap-2"><Phone size={14} className="text-indigo-500" /> {student.mobile}</span>
                <span className="flex items-center gap-2"><MapPin size={14} className="text-indigo-500" /> {student.resAddress}</span>
              </div>
            </div>

            <div className="hidden lg:block text-right">
               <img src={settings.logo} className="w-16 h-16 ml-auto mb-2 grayscale brightness-200" />
               <p className="text-[10px] font-bold uppercase tracking-tighter text-slate-500">{settings.name}</p>
               <p className="text-[9px] font-bold text-slate-600 mt-1 uppercase tracking-widest">{student.academicSession}</p>
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        </div>

        {/* Info Content */}
        <div className="p-8 md:p-12 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Column 1: Core Personal & Socio */}
            <div className="space-y-8">
              <div>
                <SectionHeader icon={ShieldCheck} title="Registry Identity" />
                <div className="space-y-1">
                  <DataRow label="Application Type" value={student.applicationType} />
                  <DataRow label="Academic Session" value={student.academicSession} />
                  <DataRow label="Registry Date" value={formatDate(student.registryDate)} />
                  <DataRow label="Aadhaar No" value={student.aadhaarNo} />
                  <DataRow label="Form No" value={student.formNo} />
                </div>
              </div>

              <div>
                <SectionHeader icon={Heart} title="Bio-Identity & Socio" />
                <div className="space-y-1">
                  <DataRow label="Date of Birth" value={formatDate(student.dob)} />
                  <DataRow label="Gender" value={student.gender} />
                  <DataRow label="Blood Group" value={student.bloodGroup} />
                  <DataRow label="Nationality" value={student.nationality} />
                  <DataRow label="Religion" value={student.religion} />
                  <DataRow label="Category" value={student.category} />
                  <DataRow label="Minority Status" value={student.minorityStatus} />
                  <DataRow label="Annual Income" value={student.annualIncome} />
                </div>
              </div>
            </div>

            {/* Column 2: Academic & Parents */}
            <div className="space-y-8">
              <div>
                <SectionHeader icon={Landmark} title="Academic Placement" />
                <div className="space-y-1">
                  <DataRow label="Target Unit" value={student.targetClass} />
                  <DataRow label="Section/Sem" value={student.section} />
                  <DataRow label="Stream" value={student.stream || 'N/A'} />
                  <DataRow label="Roll Number" value={student.rollNo} />
                  <DataRow label="Instructional Medium" value={student.medium} />
                  <DataRow label="Prev Academic Status" value={student.prevAcademicStatus} />
                </div>
              </div>

              <div>
                <SectionHeader icon={Users} title="Parental Profiles" />
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Father's Record</p>
                    <p className="font-bold text-slate-800">{student.fatherName}</p>
                    <p className="text-xs text-slate-500">{student.fatherContact}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{student.fatherOccupation}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Mother's Record</p>
                    <p className="font-bold text-slate-800">{student.motherName}</p>
                    <p className="text-xs text-slate-500">{student.motherContact}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{student.motherOccupation}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Contact & Financials */}
            <div className="space-y-8">
              <div>
                <SectionHeader icon={MapPin} title="Residency & Location" />
                <div className="space-y-1">
                  <DataRow label="Primary Mobile" value={student.mobile} />
                  <DataRow label="Alt Contact" value={student.altContact} />
                  <DataRow label="District" value={student.district} />
                  <DataRow label="State" value={student.state} />
                  <DataRow label="Pincode" value={student.pincode} />
                  <DataRow label="Res. Address" value={student.resAddress} fullWidth />
                  <DataRow label="Corr. Address" value={student.corrAddress} fullWidth />
                </div>
              </div>

              <div>
                <SectionHeader icon={GraduationCap} title="Financial Status" />
                <div className="bg-slate-950 p-6 rounded-2xl text-white shadow-xl shadow-slate-200">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                       <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">Liability</span>
                       <span className="font-bold">{formatCurrency(student.totalNetDue)}</span>
                    </div>
                    <div className="flex justify-between items-center text-emerald-400">
                       <span className="text-xs font-medium uppercase tracking-widest">Deposited</span>
                       <span className="font-bold">{formatCurrency(student.paidAmount)}</span>
                    </div>
                    <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-red-400">
                       <span className="text-[10px] font-bold uppercase tracking-widest">Outstanding Due</span>
                       <span className="text-xl font-black">{formatCurrency(student.totalNetDue - student.paidAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-slate-100">
            <div>
              <SectionHeader icon={FileText} title="Historical Credentials" />
              <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                <DataRow label="Prior Institution" value={student.prevInstitution} />
                <DataRow label="Last Grade" value={student.lastGrade} />
                <DataRow label="Result Profile" value={student.resultProfile} />
                <DataRow label="Academic Score" value={`${student.obtMarks} / ${student.maxMarks}`} />
              </div>
            </div>
            <div>
              <SectionHeader icon={Info} title="Administrative Notes" />
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-sm text-slate-700 italic min-h-[80px]">
                {student.adminRemarks || "No administrative warnings or special conditions noted."}
              </div>
            </div>
          </div>

          <div className="bg-indigo-50/30 p-8 rounded-2xl border border-indigo-100 space-y-4">
            <SectionHeader icon={Users} title="Authorized Local Guardian" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <DataRow label="Guardian Name" value={student.guardianName || 'Parents as Guardians'} />
               <DataRow label="Contact" value={student.guardianContact} />
               <DataRow label="Relation" value={student.guardianRelation} />
               <div className="md:col-span-3">
                 <DataRow label="Guardian Address" value={student.guardianAddress} fullWidth />
               </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-8 border-t border-slate-100 text-[10px] font-bold uppercase text-slate-400 flex justify-between tracking-[0.2em]">
          <span>Institutional Integrity Protocol Secured</span>
          <span>Verified: {new Date().toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export default StudentDossier;
