
import React from 'react';
import { X, Printer, ShieldCheck, AlertCircle } from 'lucide-react';
import { Student, PaymentRecord, InstitutionSettings } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface LatestReceiptProps {
  student: Student;
  allPayments: PaymentRecord[];
  settings: InstitutionSettings;
  onClose: () => void;
}

const numberToWords = (num: number): string => {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const inWords = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + inWords(n % 100) : '');
    if (n < 100000) return inWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + inWords(n % 1000) : '');
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + inWords(n % 100000) : '');
    return inWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + inWords(n % 10000000) : '');
  };

  return inWords(num) + ' Rupees Only';
};

const LatestReceipt: React.FC<LatestReceiptProps> = ({ student, allPayments, settings, onClose }) => {
  const studentPaymentsSorted = [...allPayments]
    .filter(p => p.studentId === student.id)
    .sort((a, b) => b.id.localeCompare(a.id)); // Use ID for stability

  const latestPayment = studentPaymentsSorted[0];

  const ReceiptSection = ({ type, data }: { type: 'OFFICE COPY' | 'STUDENT COPY', data: PaymentRecord }) => {
    // Find all payment records that share this receipt number
    const receiptPayments = allPayments.filter(p => p.receiptNo === data.receiptNo && p.studentId === student.id);
    const totalDeposit = receiptPayments.reduce((sum, p) => sum + p.amount, 0);
    
    const tuitionPayment = receiptPayments.filter(p => p.feeType === 'Tuition').reduce((sum, p) => sum + p.amount, 0);
    const transportPayment = receiptPayments.filter(p => p.feeType === 'Transportation').reduce((sum, p) => sum + p.amount, 0);

    const totalDueTillDate = Math.max(0, (student.totalNetDue - student.paidAmount) + (student.transportTotalFee - student.transportPaidAmount));

    return (
      <div className="border-[2px] border-black p-8 relative min-h-[550px] bg-white text-black overflow-hidden print:mb-0 mb-8">
        {/* 🏫 CENTERED MASTER HEADER */}
        <div className="flex flex-col items-center text-center border-b-2 border-black pb-8 mb-6">
          <div className="w-24 h-24 mb-4 flex items-center justify-center p-1 border border-black/10 rounded overflow-hidden">
            {settings.logo ? (
              <img src={settings.logo} className="w-full h-full object-contain" alt="Logo" />
            ) : (
              <div className="w-full h-full border border-black flex items-center justify-center font-black text-xs uppercase text-center leading-tight">LOGO</div>
            )}
          </div>
          
          <div className="space-y-1">
            <h1 className="text-4xl font-black uppercase leading-none mb-1">{settings.name}</h1>
            <p className="text-[11px] font-bold uppercase leading-tight text-black">{settings.address}</p>
            
            <div className="flex justify-center gap-x-6 text-[10px] font-bold uppercase text-black pt-1">
              <span>Contact: {settings.phone}</span>
              <span>•</span>
              <span>Email: {settings.email}</span>
            </div>
            
            <div className="flex justify-center gap-x-6 text-[10px] font-black uppercase tracking-tight">
              <span>Registration No: {settings.registrationNo}</span>
              {settings.affiliationCode && (
                <>
                  <span>•</span>
                  <span>Affiliation: {settings.affiliationCode}</span>
                </>
              )}
            </div>

            <div className="pt-3">
              <div className="inline-block px-8 py-2 bg-black text-white text-[12px] font-black uppercase tracking-[0.3em] rounded-sm">
                Academic Session: {settings.academicSession}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
           <div className="border-2 border-black px-6 py-2 bg-slate-100">
              <p className="text-[14px] font-black uppercase tracking-widest">{type}</p>
           </div>
           <div className="flex gap-10">
              <div className="text-right">
                <span className="text-[9px] font-black text-slate-500 uppercase block">Receipt Number</span>
                <span className="text-[16px] font-black font-mono">{data.receiptNo}</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-black text-slate-500 uppercase block">Date</span>
                <span className="text-[14px] font-black">{formatDate(data.date)}</span>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-x-12 p-6 border border-black bg-slate-50/30">
          <div className="space-y-2 text-[11px] font-bold uppercase">
            <div className="flex"><span className="w-32 text-slate-500">SR Number:</span> <span className="font-black">{student.srNo}</span></div>
            <div className="flex"><span className="w-32 text-slate-500">Student Name:</span> <span className="font-black text-sm">{student.firstName} {student.lastName}</span></div>
            <div className="flex"><span className="w-32 text-slate-500">Father's Name:</span> <span className="font-bold">{student.fatherName}</span></div>
          </div>
          <div className="space-y-2 text-[11px] font-bold uppercase">
            <div className="flex"><span className="w-32 text-slate-500">Admission No:</span> <span className="font-black">{student.admissionNo}</span></div>
            <div className="flex"><span className="w-32 text-slate-500">Academic Unit:</span> <span className="font-black">{student.targetClass} • {student.section}</span></div>
            <div className="flex"><span className="w-32 text-slate-500">Contact No:</span> <span>{student.mobile}</span></div>
          </div>
        </div>

        <table className="w-full mt-10 border-collapse border border-black">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-black px-4 py-3 text-[10px] font-black uppercase text-left w-12">S.No</th>
              <th className="border border-black px-4 py-3 text-[10px] font-black uppercase text-left">Fee Head / Description</th>
              <th className="border border-black px-4 py-3 text-[10px] font-black uppercase text-right w-36">Annual Liability</th>
              <th className="border border-black px-4 py-3 text-[10px] font-black uppercase text-right w-36 bg-slate-200">Deposited Now</th>
            </tr>
          </thead>
          <tbody>
            {tuitionPayment > 0 && (
              <tr>
                <td className="border border-black px-4 py-2.5 text-[11px] font-bold text-center">01</td>
                <td className="border border-black px-4 py-2.5 text-[11px] font-bold uppercase">Academic Tuition & Installments</td>
                <td className="border border-black px-4 py-2.5 text-[11px] font-bold text-right">{formatCurrency(student.totalNetDue)}</td>
                <td className="border border-black px-4 py-2.5 text-[11px] font-black text-right">{formatCurrency(tuitionPayment)}</td>
              </tr>
            )}
            {transportPayment > 0 && (
              <tr>
                <td className="border border-black px-4 py-2.5 text-[11px] font-bold text-center">{tuitionPayment > 0 ? '02' : '01'}</td>
                <td className="border border-black px-4 py-2.5 text-[11px] font-bold uppercase">Transportation / Logistics Fees</td>
                <td className="border border-black px-4 py-2.5 text-[11px] font-bold text-right">{formatCurrency(student.transportTotalFee)}</td>
                <td className="border border-black px-4 py-2.5 text-[11px] font-black text-right">{formatCurrency(transportPayment)}</td>
              </tr>
            )}
            <tr className="bg-slate-50 border-t-2 border-black">
              <td colSpan={3} className="border border-black px-4 py-3 text-[12px] font-black uppercase text-right">Net Aggregate Transaction Value</td>
              <td className="border border-black px-4 py-3 text-[16px] font-black text-right bg-slate-100">{formatCurrency(totalDeposit)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-6 flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="flex-1 space-y-4 w-full">
            <div className="flex flex-col gap-1 border-b border-black/20 pb-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Aggregate Amount in Words</span>
              <span className="text-[11px] font-black uppercase italic text-black">{numberToWords(totalDeposit)}</span>
            </div>
            <div className="grid grid-cols-2 gap-6">
               <div className="flex flex-col gap-1 border-b border-black/20 pb-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Payment Instrument</span>
                  <span className="text-[11px] font-black uppercase text-black">{data.mode}</span>
               </div>
               <div className="flex flex-col gap-1 border-b border-black/20 pb-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Auth Ref</span>
                  <span className="text-[11px] font-black uppercase text-black">{data.remarks || 'VERIFIED TRANSACTION'}</span>
               </div>
            </div>
          </div>

          <div className="w-full md:w-64 border-2 border-black bg-slate-900 text-white p-5 rounded-sm shadow-xl">
             <div className="flex justify-between items-center mb-1 text-slate-400">
                <span className="text-[9px] font-bold uppercase">Academic Balance</span>
                <span className="text-[10px]">{formatCurrency(student.totalNetDue - student.paidAmount)}</span>
             </div>
             <div className="flex justify-between items-center mb-4 text-slate-400">
                <span className="text-[9px] font-bold uppercase">Bus Fee Balance</span>
                <span className="text-[10px]">{formatCurrency(student.transportTotalFee - student.transportPaidAmount)}</span>
             </div>
             <div className="border-t border-white/20 pt-3 flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-white tracking-widest">Net Payable</span>
                <span className="text-[18px] font-black text-rose-400">{formatCurrency(totalDueTillDate)}</span>
             </div>
          </div>
        </div>

        <div className="mt-20 flex justify-between items-end">
           <div className="text-center w-52">
              <div className="border-b-2 border-black mb-2"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-600">Authorized Signature</p>
           </div>
           <div className="text-center w-52">
              <div className="border-b-2 border-black mb-2"></div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black">Office Stamp</p>
           </div>
        </div>

        <div className="absolute bottom-3 left-0 right-0 text-center px-10">
           <p className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-300 italic">
             REGISTRY DOCUMENT PROTECTED BY EDUCHAIN ERP SECURITY PROTOCOL
           </p>
        </div>
      </div>
    );
  };

  if (!latestPayment) {
    return (
      <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[400] flex items-center justify-center p-6 no-print">
        <div className="bg-white rounded-[2rem] w-full max-w-md p-10 text-center space-y-6 animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400"><AlertCircle size={40} /></div>
          <div><h3 className="text-xl font-black uppercase tracking-tight text-slate-800">No Registry Records</h3><p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2 leading-relaxed">Financial history for "{student.firstName} {student.lastName}" is empty.</p></div>
          <button onClick={onClose} className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all">Return to Registry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-[400] flex justify-center overflow-y-auto no-print">
      <div className="w-full max-w-[850px] my-10 relative px-4">
        <div className="fixed top-8 right-8 flex gap-4 no-print z-[500]">
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white text-black border-2 border-black rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-xl"><Printer size={16} /> Print Receipt</button>
          <button onClick={onClose} className="p-2.5 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-all shadow-xl"><X size={24} /></button>
        </div>
        <div className="space-y-12 print:space-y-0">
           <ReceiptSection type="OFFICE COPY" data={latestPayment} />
           <div className="border-t-2 border-dashed border-white/20 my-8 no-print relative"><div className="absolute left-1/2 -translate-x-1/2 -top-3 bg-slate-900 px-6 py-1 text-[8px] font-black text-white uppercase tracking-[0.4em] rounded-full border border-white/10">Detach Here</div></div>
           <ReceiptSection type="STUDENT COPY" data={latestPayment} />
        </div>
      </div>
    </div>
  );
};

export default LatestReceipt;
