
import React from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';
import { PaymentRecord, InstitutionSettings, Student } from '../types';
import { LedgerFilters } from './PaymentHistory';
import { formatCurrency, formatDate } from '../utils/format';

interface PaymentLedgerReportProps {
  filters: LedgerFilters;
  payments: PaymentRecord[];
  students: Student[];
  settings: InstitutionSettings;
  onClose: () => void;
}

const PaymentLedgerReport: React.FC<PaymentLedgerReportProps> = ({ filters, payments, students, settings, onClose }) => {
  const filteredData = payments.filter(p => {
    const student = students.find(s => s.id === p.studentId);
    if (!student) return false;
    const date = p.date;
    const matchesDate = date >= filters.fromDate && date <= filters.toDate;
    const matchesClass = filters.classId ? student.targetClass === filters.classId : true;
    const matchesSection = filters.section ? student.section === filters.section : true;
    const matchesStream = filters.stream ? student.stream === filters.stream : true;
    return matchesDate && matchesClass && matchesSection && matchesStream;
  }).sort((a, b) => a.date.localeCompare(b.date));

  const totalAmount = filteredData.reduce((sum, p) => sum + p.amount, 0);

  const tableHeaderClass = "border border-black bg-slate-50 px-2 py-3 text-[10px] font-black uppercase text-black text-left";
  const tableCellClass = "border border-black px-2 py-2 text-[10px] font-bold text-black";

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[300] flex justify-center overflow-y-auto no-print">
      <div className="bg-white w-full max-w-5xl min-h-screen my-6 p-[50px] shadow-2xl relative print:m-0 print:p-[30px] print:shadow-none print:w-full print:absolute print:inset-0">
        
        <div className="absolute top-8 right-8 flex gap-4 no-print">
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl transition-all"><Printer size={16} /> Print Full Ledger</button>
          <button onClick={onClose} className="p-2.5 bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all shadow-sm"><X size={24} /></button>
        </div>

        {/* 🏫 CENTERED MASTER HEADER */}
        <div className="flex flex-col items-center text-center mb-10 pb-8 border-b-2 border-black">
          <div className="w-28 h-28 mb-4 flex items-center justify-center p-1 border border-black/10 rounded-xl overflow-hidden bg-white">
            {settings.logo ? (
               <img src={settings.logo} alt="Logo" className="w-full h-full object-contain" />
            ) : (
               <div className="w-full h-full bg-slate-100 border border-black flex items-center justify-center font-black text-black text-xs">LOGO</div>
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
            
            <div className="pt-6">
              <div className="inline-block border-y-2 border-black px-12 py-3 bg-slate-50">
                <span className="text-lg font-black uppercase tracking-[0.4em]">Institutional Transaction Registry</span>
                <p className="text-[11px] font-bold uppercase text-slate-500 mt-1 tracking-[0.2em] italic">Extract Period: {formatDate(filters.fromDate)} to {formatDate(filters.toDate)}</p>
              </div>
            </div>
          </div>
        </div>

        <table className="w-full border-collapse border border-black mt-4">
          <thead>
            <tr>
              <th className={tableHeaderClass}>S.No</th>
              <th className={tableHeaderClass}>Registry Date</th>
              <th className={tableHeaderClass}>Receipt Ref</th>
              <th className={tableHeaderClass}>Student Identity</th>
              <th className={tableHeaderClass}>Academic Unit</th>
              <th className={tableHeaderClass}>Instrument</th>
              <th className={`${tableHeaderClass} text-right`}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((p, idx) => (
              <tr key={p.id}>
                <td className={tableCellClass}>{String(idx + 1).padStart(2, '0')}</td>
                <td className={tableCellClass}>{formatDate(p.date)}</td>
                <td className={`${tableCellClass} font-mono font-black`}>{p.receiptNo}</td>
                <td className={`${tableCellClass} uppercase font-black`}>{p.studentName}</td>
                <td className={`${tableCellClass} uppercase`}>{p.className} - {p.section}</td>
                <td className={tableCellClass}>{p.mode}</td>
                <td className={`${tableCellClass} text-right font-black`}>{formatCurrency(p.amount)}</td>
              </tr>
            ))}
            {filteredData.length === 0 && (
              <tr><td colSpan={7} className="border border-black p-20 text-center text-slate-300 font-black uppercase tracking-widest italic">No financial transactions detected for the specified criteria</td></tr>
            )}
          </tbody>
        </table>

        <div className="mt-10 flex justify-end">
           <div className="w-80 border-2 border-black bg-slate-50 rounded-sm">
              <div className="flex justify-between p-3 border-b border-black">
                 <span className="text-[11px] font-black uppercase">Aggregate Entries:</span>
                 <span className="text-[12px] font-black">{filteredData.length} Records</span>
              </div>
              <div className="flex justify-between p-4 bg-slate-100">
                 <span className="text-[12px] font-black uppercase">Consolidated Revenue:</span>
                 <span className="text-[20px] font-black tracking-tighter">{formatCurrency(totalAmount)}</span>
              </div>
           </div>
        </div>

        <div className="mt-28 flex justify-between items-end">
           <div className="text-center w-64">
              <div className="border-b-2 border-black mb-2 mx-auto"></div>
              <p className="text-[10px] font-black uppercase text-slate-500">Accountant Signature</p>
           </div>
           <div className="text-center w-64">
              <div className="border-b-2 border-black mb-2 mx-auto"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em]">Administrative Auth</p>
           </div>
        </div>

        <div className="mt-16 text-center border-t border-slate-100 pt-5">
           <p className="text-[8px] font-black uppercase text-slate-300 tracking-[0.4em]">PROPRIETARY REGISTRY DOCUMENT • CONFIRMED: {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentLedgerReport;
