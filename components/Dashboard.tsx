
import React from 'react';
import { Users, IndianRupee, Wallet, Calendar, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../utils/format';
import { Student, PaymentRecord } from '../types';

interface DashboardProps {
  students: Student[];
  payments: PaymentRecord[];
  onNavigate?: (module: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ students, payments }) => {
  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalDue = students.reduce((sum, s) => sum + (s.totalNetDue - s.paidAmount), 0);
  const todayTransactions = payments.filter(p => p.date === new Date().toISOString().split('T')[0]).length;

  const stats = [
    { label: 'Total Students', value: students.length, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: IndianRupee, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Due Fees', value: formatCurrency(totalDue), icon: Wallet, color: 'bg-orange-50 text-orange-600' },
    { label: "Today's Transactions", value: todayTransactions, icon: Calendar, color: 'bg-indigo-50 text-indigo-600' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`p-4 rounded-xl ${stat.color}`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">{stat.label}</p>
              <p className="text-2xl font-black text-slate-800 tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-200 shadow-xl overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Recent Context Activities</h3>
            <span className="flex items-center gap-1.5 px-3 py-1 bg-white text-[9px] font-black uppercase text-indigo-600 rounded-lg border border-slate-200">Live Registry</span>
          </div>
          <div className="divide-y divide-slate-100">
            {payments.slice(-5).reverse().map((p) => (
              <div key={p.id} className="px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-all group h-24">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-lg shadow-lg">
                    {p.studentName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-base font-black text-slate-800 uppercase leading-none mb-1">{p.studentName}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.className} • {p.mode} Payment</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-emerald-600 leading-none">+{formatCurrency(p.amount)}</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">{new Date(p.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {payments.length === 0 && (
              <div className="p-20 text-center flex flex-col items-center gap-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-200"><Calendar size={32} /></div>
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] italic">No Transactions in this context</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-slate-950 rounded-[2rem] p-8 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden group min-h-[300px]">
              <div className="relative z-10">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/20"><ShieldCheck size={20} /></div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-4 leading-tight">Registry Privacy Protocol</h3>
                <p className="text-slate-400 text-xs font-bold leading-relaxed uppercase tracking-wider">
                  You are viewing the isolated data for the current Institution & Medium. Changes made here will not propagate across other contexts.
                </p>
              </div>
              <div className="mt-8 pt-8 border-t border-white/10 relative z-10">
                <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-500 mb-4">Instance Monitor</p>
                <div className="space-y-3">
                  <div className="flex justify-between items-center"><span className="text-[10px] font-bold uppercase text-slate-400">Environment Integrity</span><span className="text-emerald-400 text-[10px] font-black uppercase">Verified</span></div>
                  <div className="flex justify-between items-center"><span className="text-[10px] font-bold uppercase text-slate-400">Data Isolation</span><span className="text-indigo-400 text-[10px] font-black uppercase">Strict</span></div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-600/20 transition-all"></div>
           </div>
           
           <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-6">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner shrink-0"><IndianRupee size={32} /></div>
              <div>
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Revenue</p>
                 <p className="text-2xl font-black text-slate-800">{formatCurrency(totalRevenue)}</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
