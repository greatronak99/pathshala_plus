
import React from 'react';
import { X, Printer, Calendar, ShieldCheck } from 'lucide-react';
import { Student, PaymentRecord, InstitutionSettings, FeeStructure } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface StudentLedgerProps {
  student: Student;
  payments: PaymentRecord[];
  settings: InstitutionSettings;
  feeStructures: FeeStructure[];
  onClose: () => void;
}

const StudentLedger: React.FC<StudentLedgerProps> = ({ student, payments, settings, feeStructures, onClose }) => {
  const studentPayments = payments.filter(p => p.studentId === student.id);
  const feeConfig = feeStructures.find(f => f.classId === student.targetClass && (!f.stream || f.stream === student.stream));
  
  const totalAcademicFees = student.totalNetDue;
  const totalTransportFees = student.transportTotalFee;
  const grandLiability = totalAcademicFees + totalTransportFees;

  const totalPaidTuition = student.paidAmount;
  const totalPaidTransport = student.transportPaidAmount;
  const grandDeposited = totalPaidTuition + totalPaidTransport;

  const netDue = Math.max(0, grandLiability - grandDeposited);

  const tableHeaderClass = "border border-black bg-slate-50 px-3 py-2.5 text-[11px] font-black uppercase text-black text-left";
  const tableCellClass = "border border-black px-3 py-2 text-[11px] font-bold text-black";
  const totalRowClass = "font-black text-black border-t-2 border-black bg-slate-100";

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[200] flex justify-center overflow-y-auto no-print">
      <div className="bg-white w-full max-w-4xl min-h-[1123px] my-6 p-[50px] shadow-2xl relative animate-in fade-in zoom-in-95 duration-300 print:m-0 print:p-[30px] print:shadow-none print:w-full print:absolute print:inset-0">
        
        <div className="absolute top-6 right-8 flex gap-4 no-print">
          <button onClick={() => window.print()} className="flex items-center gap-2 px-5 py-2.5 bg-black text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl"><Printer size={16} /> Print Full Ledger</button>
          <button onClick={onClose} className="p-2.5 bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all shadow-sm"><X size={24} /></button>
        </div>

        {/* 🏫 CENTERED MASTER HEADER */}
        <div className="flex flex-col items-center text-center mb-10 pb-8 border-b-2 border-black">
          <div className="w-28 h-28 mb-4 flex items-center justify-center p-1 border border-black/10 rounded-xl overflow-hidden bg-white">
            {settings.logo ? (
               <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" />
            ) : (
               <div className="w-full h-full bg-slate-100 border border-black flex items-center justify-center font-black text-black text-[10px] uppercase text-center">NO LOGO</div>
            )}
          </div>
          
          <div className="space-y-1">
            <h1 className="text-4xl font-black uppercase text-black leading-none mb-1">{settings.name}</h1>
            <p className="text-[12px] font-bold text-black uppercase leading-tight">{settings.address}</p>
            
            <div className="flex justify-center gap-x-6 text-[11px] font-bold uppercase text-black pt-1">
              <span>Contact: {settings.phone}</span>
              <span>•</span>
              <span>Email: {settings.email}</span>
            </div>
            
            <div className="flex justify-center gap-x-6 text-[11px] font-black uppercase tracking-tight">
              <span>Registration No: {settings.registrationNo}</span>
              {settings.affiliationCode && (
                <>
                  <span>•</span>
                  <span>Affiliation: {settings.affiliationCode}</span>
                </>
              )}
              {settings.website && (
                <>
                  <span>•</span>
                  <span>Website: {settings.website}</span>
                </>
              )}
            </div>
            
            <div className="pt-5">
              <div className="inline-block px-10 py-3 bg-black text-white text-[14px] font-black uppercase tracking-[0.4em] rounded-sm shadow-lg">
                STUDENT ACCOUNT LEDGER • SESSION: {settings.academicSession}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-16 mt-8 border-2 border-black p-6 bg-slate-50/50 rounded-sm">
          <div className="space-y-2">
            <div className="flex text-[11px]"><span className="font-bold w-32 text-slate-500 uppercase">Admission No:</span> <span className="uppercase font-black">{student.admissionNo}</span></div>
            <div className="flex text-[11px]"><span className="font-bold w-32 text-slate-500 uppercase">Student Name:</span> <span className="uppercase font-black text-sm">{student.firstName} {student.lastName}</span></div>
            <div className="flex text-[11px]"><span className="font-bold w-32 text-slate-500 uppercase">Father's Name:</span> <span className="uppercase font-bold">{student.fatherName}</span></div>
          </div>
          <div className="space-y-2">
            <div className="flex text-[11px]"><span className="font-bold w-36 text-slate-500 uppercase">Academic Unit:</span> <span className="uppercase font-black">{student.targetClass} • {student.section}</span></div>
            <div className="flex text-[11px]"><span className="font-bold w-36 text-slate-500 uppercase">Primary Contact:</span> <span>{student.mobile}</span></div>
            <div className="flex text-[11px]"><span className="font-bold w-36 text-slate-500 uppercase">Ledger Checked:</span> <span className="font-black">{formatDate(new Date().toISOString())}</span></div>
          </div>
        </div>

        <div className="mt-12 space-y-10">
          <section>
            <h3 className="text-[12px] font-black uppercase mb-3 flex items-center gap-2"><ShieldCheck size={16} /> Annual Liability Consolidation</h3>
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr>
                  <th className={tableHeaderClass}>S.No</th>
                  <th className={tableHeaderClass}>Fee Head Particulars</th>
                  <th className={tableHeaderClass}>Annual Liability</th>
                  <th className={tableHeaderClass}>Registry Deposited</th>
                  <th className={tableHeaderClass}>Outstanding Balance</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={tableCellClass}>01</td>
                  <td className={tableCellClass}>Academic Tuition Fees (Term 1 & 2)</td>
                  <td className={tableCellClass}>{formatCurrency(totalAcademicFees)}</td>
                  <td className={tableCellClass}>{formatCurrency(totalPaidTuition)}</td>
                  <td className={tableCellClass}>{formatCurrency(Math.max(0, totalAcademicFees - totalPaidTuition))}</td>
                </tr>
                <tr>
                  <td className={tableCellClass}>02</td>
                  <td className={tableCellClass}>Transportation / Logistics Support Fees</td>
                  <td className={tableCellClass}>{formatCurrency(totalTransportFees)}</td>
                  <td className={tableCellClass}>{formatCurrency(totalPaidTransport)}</td>
                  <td className={tableCellClass}>{formatCurrency(Math.max(0, totalTransportFees - totalPaidTransport))}</td>
                </tr>
                <tr className={totalRowClass}>
                  <td colSpan={2} className={`${tableCellClass} text-right font-black`}>NET AGGREGATE TOTALS</td>
                  <td className={tableCellClass}>{formatCurrency(grandLiability)}</td>
                  <td className={tableCellClass}>{formatCurrency(grandDeposited)}</td>
                  <td className={`${tableCellClass} text-rose-700`}>{formatCurrency(netDue)}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section>
            <h3 className="text-[12px] font-black uppercase mb-3">Transaction Registry Log</h3>
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr>
                  <th className={tableHeaderClass}>S.No</th>
                  <th className={tableHeaderClass}>Receipt Ref</th>
                  <th className={tableHeaderClass}>Registry Date</th>
                  <th className={tableHeaderClass}>Particular</th>
                  <th className={tableHeaderClass}>Instrument</th>
                  <th className={`${tableHeaderClass} text-right`}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {studentPayments.map((p, idx) => (
                  <tr key={p.id}>
                    <td className={tableCellClass}>{String(idx + 1).padStart(2, '0')}</td>
                    <td className={`${tableCellClass} font-mono font-black`}>{p.receiptNo}</td>
                    <td className={tableCellClass}>{formatDate(p.date)}</td>
                    <td className={tableCellClass}>{p.feeType}</td>
                    <td className={tableCellClass}>{p.mode}</td>
                    <td className={`${tableCellClass} text-right font-black`}>{formatCurrency(p.amount)}</td>
                  </tr>
                ))}
                {studentPayments.length === 0 && (
                  <tr><td colSpan={6} className={`${tableCellClass} text-center py-10 text-slate-400 italic font-medium`}>No registry entries detected for this student profile.</td></tr>
                )}
              </tbody>
            </table>
          </section>
        </div>

        <div className="mt-auto pt-24 flex justify-between items-end">
           <div className="text-center w-56">
              <div className="border-b-2 border-black mb-2 mx-auto"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Registry Accountant</p>
           </div>
           <div className="text-center">
              <p className="text-[11px] font-black uppercase mb-1 text-slate-500 tracking-widest">Consolidated Balance</p>
              <p className="text-4xl font-black text-rose-600 tracking-tighter">{formatCurrency(netDue)}</p>
           </div>
           <div className="text-center w-56">
              <div className="border-b-2 border-black mb-2 mx-auto"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">Office Seal</p>
           </div>
        </div>

        <div className="mt-12 text-center border-t border-slate-100 pt-5">
           <p className="text-[8px] font-black uppercase text-slate-300 tracking-[0.5em]">PROPRIETARY INSTITUTIONAL REGISTRY DOCUMENT • SECURED BY EDUCHAIN ERP</p>
        </div>
      </div>
    </div>
  );
};

export default StudentLedger;
