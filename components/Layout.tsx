
import React, { ReactNode } from 'react';
import { 
  LayoutDashboard, 
  UserPlus, 
  Users, 
  UserCog, 
  Wallet, 
  CreditCard, 
  History, 
  MessageSquare, 
  TrendingUp, 
  Receipt, 
  Settings,
  School,
  GraduationCap,
  Languages,
  Maximize2
} from 'lucide-react';
import { AppMode, InstitutionSettings } from '../types';

interface LayoutProps {
  children: ReactNode;
  activeModule: string;
  setActiveModule: (m: string) => void;
  mode: AppMode;
  setMode: (m: AppMode) => void;
  language: 'english' | 'hindi';
  setLanguage: (lang: 'english' | 'hindi') => void;
  settings: InstitutionSettings;
  onOpenScanner?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeModule, 
  setActiveModule, 
  mode, 
  setMode, 
  language,
  setLanguage,
  settings,
  onOpenScanner
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add-student', label: 'Add Student', icon: UserPlus },
    { id: 'view-student', label: 'View Student', icon: Users },
    { id: 'update-student', label: 'Update Student', icon: UserCog },
    { id: 'due-fees', label: 'Due Fees', icon: Wallet },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'payment-history', label: 'Payment History', icon: History },
    { id: 'communication', label: 'Communication', icon: MessageSquare },
    { id: 'promotion', label: 'Promotion', icon: TrendingUp },
    { id: 'receipts', label: 'Receipts', icon: Receipt },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col no-print">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            {settings.name.charAt(0)}
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-none">EduChain</h1>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">ERP v3.0</p>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors cursor-pointer ${
                activeModule === item.id 
                  ? 'text-indigo-600 bg-indigo-50 border-r-4 border-indigo-600' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 text-[10px] text-slate-400 text-center">
          &copy; 2025 EduChain Management Systems
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 no-print shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <img src={settings.logo} alt="Logo" className="w-8 h-8 rounded object-cover shadow-sm" />
              <span className="font-bold text-slate-700 tracking-tight">{settings.name}</span>
            </div>

            {/* 📸 SCANNER ICON */}
            <button 
              onClick={onOpenScanner}
              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all border border-indigo-100 group cursor-pointer"
              title="Open Face Scanner"
            >
              <Maximize2 size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest hidden lg:inline">Face Scanner</span>
            </button>
          </div>

          <div className="flex items-center gap-8">
            {/* Language Selector */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setLanguage('english')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  language === 'english' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                English
              </button>
              <button 
                onClick={() => setLanguage('hindi')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  language === 'hindi' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Hindi
              </button>
            </div>

            <div className="h-8 w-px bg-slate-200"></div>

            {/* Institution Mode Selector */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button 
                onClick={() => setMode('school')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  mode === 'school' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <School size={14} />
                School
              </button>
              <button 
                onClick={() => setMode('college')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  mode === 'college' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <GraduationCap size={14} />
                College
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
