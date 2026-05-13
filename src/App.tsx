import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  FileText, 
  Settings, 
  LogOut, 
  Search,
  Bell,
  Menu,
  X,
  Plus,
  UserPlus,
  Activity,
  Bed,
  Scan,
  TestTube,
  ShieldAlert,
  Printer,
  Edit,
  Trash2,
  ChevronRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { format, differenceInDays } from 'date-fns';
import { ar } from 'date-fns/locale';

// Types and Constants
import { Patient, User, DepartmentType, InternalDeptType, AppStats } from './types';
import { DEPARTMENTS, INTERNAL_DEPARTMENTS, APP_COLORS } from './constants';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-200' 
      : 'text-slate-500 hover:bg-cyan-50 hover:text-cyan-600'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="text-white" size={24} />
      </div>
      {trend && (
        <span className="text-emerald-500 text-xs font-bold flex items-center gap-1">
          <TrendingUp size={14} />
          {trend}
        </span>
      )}
    </div>
    <div className="mt-4">
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
    </div>
  </div>
);

// --- Main App Logic ---

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [showDownloadHelp, setShowDownloadHelp] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [dischargingPatient, setDischargingPatient] = useState<Patient | null>(null);
  
  // Login Form State
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Form State for Patient
  const [formData, setFormData] = useState<Partial<Patient>>({
    fullName: '',
    phone: '',
    nationalId: '',
    age: 0,
    gender: 'ذكر',
    address: '',
    notes: '',
    department: 'الاستقبال',
  });

  // Discharge Outcome State
  const [dischargeOutcome, setDischargeOutcome] = useState<Patient['dischargeOutcome']>('معافى');

  // Load Initial Data
  useEffect(() => {
    const initData = async () => {
      if (window.electronAPI) {
        const data = await window.electronAPI.loadData();
        setPatients(data);
      } else {
        const savedPatients = localStorage.getItem('hospital_patients');
        if (savedPatients) {
          setPatients(JSON.parse(savedPatients));
        }
      }
    };
    
    initData();
    
    const savedUser = localStorage.getItem('hospital_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  // Save Patients to "Database"
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.saveData(patients);
    } else {
      localStorage.setItem('hospital_patients', JSON.stringify(patients));
    }
  }, [patients]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const username = loginData.username.trim().toLowerCase();
    const password = loginData.password.trim();
    
    // Simple authentication for demo
    if (username === 'admin' && password === '123456') {
      const newUser: User = { id: '1', username: 'admin', role: 'admin', name: 'مدير النظام' };
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem('hospital_user', JSON.stringify(newUser));
    } else if (username === 'user' && password === '123456') {
      const newUser: User = { id: '2', username: 'user', role: 'reception', name: 'موظف استقبال' };
      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem('hospital_user', JSON.stringify(newUser));
    } else {
      setLoginError('اسم المستخدم أو كلمة المرور غير صحيحة. تأكد من أن الأدمن هو admin والباسورد 123456');
    }
  };

  const quickLogin = (type: 'admin' | 'user') => {
    const username = type === 'admin' ? 'admin' : 'user';
    const password = '123456';
    const newUser: User = type === 'admin' 
      ? { id: '1', username: 'admin', role: 'admin', name: 'مدير النظام' }
      : { id: '2', username: 'user', role: 'reception', name: 'موظف استقبال' };
    
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('hospital_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('hospital_user');
  };

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingPatient) {
      setPatients(patients.map(p => p.id === editingPatient.id ? { ...p, ...formData } as Patient : p));
      setEditingPatient(null);
    } else {
      const lastId = patients.length > 0 ? Math.max(...patients.map(p => p.serialNumber)) : 10000;
      const newPatient: Patient = {
        id: Math.random().toString(36).substr(2, 9),
        serialNumber: lastId + 1,
        fullName: formData.fullName || '',
        entryDate: new Date().toISOString(),
        phone: formData.phone || '',
        nationalId: formData.nationalId || '',
        age: Number(formData.age) || 0,
        gender: formData.gender as 'ذكر' | 'أنثى',
        address: formData.address || '',
        notes: formData.notes || '',
        department: formData.department as DepartmentType,
        subDepartment: formData.subDepartment,
        status: 'انتظار',
      };
      setPatients([...patients, newPatient]);
    }
    
    setShowPatientModal(false);
    setFormData({
      fullName: '',
      phone: '',
      nationalId: '',
      age: 0,
      gender: 'ذكر',
      address: '',
      notes: '',
      department: 'الاستقبال',
    });
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData(patient);
    setShowPatientModal(true);
  };

  const handleDischarge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dischargingPatient) return;

    if (window.confirm(`تأكيد خروج المريض: ${dischargingPatient.fullName}\nالحالة: ${dischargeOutcome}\nمدة الإقامة: ${calculateStayDuration(dischargingPatient)}\n\nهل أنت متأكد من استمرار هذه العملية؟`)) {
      setPatients(patients.map(p => p.id === dischargingPatient.id ? { 
        ...p, 
        status: 'خروج', 
        dischargeDate: new Date().toISOString(),
        dischargeOutcome: dischargeOutcome 
      } : p));

      setShowDischargeModal(false);
      setDischargingPatient(null);
    }
  };

  const calculateStayDuration = (patient: Patient) => {
    const start = new Date(patient.entryDate);
    const end = patient.dischargeDate ? new Date(patient.dischargeDate) : new Date();
    const days = differenceInDays(end, start);
    return days === 0 ? 'أقل من يوم' : `${days} يوم`;
  };

  const deletePatient = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المريض؟')) {
      setPatients(patients.filter(p => p.id !== id));
    }
  };

  const printReceipt = (patient: Patient) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <html dir="rtl">
        <head>
          <title>إيصال مريض - ${patient.fullName}</title>
          <style>
            body { font-family: 'Arial', sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #0891b2; padding-bottom: 20px; margin-bottom: 40px; }
            .row { display: flex; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
            .label { font-weight: bold; width: 150px; color: #666; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="font-size: 24px;">مستشفى الحميات والجهاز الهضمى والكبد بقنا</h1>
            <p>إيصال بيانات مريض - قسم الاستقبال</p>
          </div>
          <div class="row"><div class="label">رقم الملف:</div><div>#${patient.serialNumber}</div></div>
          <div class="row"><div class="label">اسم المريض:</div><div>${patient.fullName}</div></div>
          <div class="row"><div class="label">تاريخ الدخول:</div><div>${format(new Date(patient.entryDate), 'yyyy/MM/dd hh:mm a', { locale: ar })}</div></div>
          <div class="row"><div class="label">الرقم القومي:</div><div>${patient.nationalId}</div></div>
          <div class="row"><div class="label">القسم:</div><div>${patient.department} ${patient.subDepartment ? '- ' + patient.subDepartment : ''}</div></div>
          <div class="row"><div class="label">ملاحظات:</div><div>${patient.notes || 'لا يوجد'}</div></div>
          <div class="footer">
            <p>تم استخراج هذا الإيصال إلكترونياً | نظام إدارة المشافي الذكي</p>
          </div>
          <script>window.print(); setTimeout(() => window.close(), 500);</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredPatients = patients.filter(p => 
    p.fullName.includes(searchTerm) || 
    p.nationalId.includes(searchTerm) || 
    p.phone.includes(searchTerm) || 
    p.serialNumber.toString().includes(searchTerm)
  );

  const stats: AppStats = {
    todayPatients: patients.filter(p => p.entryDate.startsWith(new Date().toISOString().split('T')[0])).length,
    emergencyCases: patients.filter(p => p.department === 'الطوارئ').length,
    transferredCases: patients.filter(p => p.status === 'تحويل').length,
    internalPatients: patients.filter(p => p.department === 'الأقسام الداخلية').length,
  };

  // --- UI Sections ---

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans rtl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden border border-slate-100"
        >
          <div className="bg-cyan-600 p-8 text-center text-white">
            <div className="bg-white/20 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/30 overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=200" 
                alt="Logo" 
                className="w-full h-full object-cover opacity-80"
                referrerPolicy="no-referrer"
              />
            </div>
            <h1 className="text-xl font-bold leading-tight">مستشفى الحميات والجهاز الهضمى والكبد بقنا</h1>
            <p className="text-cyan-100 mt-2 text-sm">نظام الإدارة الذكي</p>
          </div>
          
          <form className="p-8 space-y-6" onSubmit={handleLogin}>
            {loginError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium text-center">
                {loginError}
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600 mr-1">اسم المستخدم</label>
              <input 
                type="text" 
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-right"
                placeholder="أدخل اسم المستخدم"
                required
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-600 mr-1">كلمة المرور</label>
              <input 
                type="password" 
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-right"
                placeholder="••••••••"
                required
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
              />
            </div>
            
            <button 
              type="submit"
              className="w-full bg-cyan-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-cyan-200 hover:bg-cyan-700 hover:shadow-cyan-300 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>دخول النظام</span>
              <ChevronRight size={20} className="rotate-180" />
            </button>

            <div className="flex gap-4 pt-2">
              <button 
                type="button"
                onClick={() => quickLogin('admin')}
                className="flex-1 text-xs font-bold py-2 px-4 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all"
              >
                دخول الأدمن مباشرة
              </button>
              <button 
                type="button"
                onClick={() => quickLogin('user')}
                className="flex-1 text-xs font-bold py-2 px-4 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all"
              >
                دخول الاستقبال مباشرة
              </button>
            </div>
            
            <div className="text-center text-slate-400 text-xs">
              اسم المستخدم: admin | الباسورد: 123456
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans rtl text-right">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-l border-slate-200 p-6 flex flex-col fixed h-full z-10">
        <div className="flex flex-col items-center gap-3 mb-10 px-2 text-center">
          <div className="p-1 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden w-20 h-20 flex items-center justify-center">
             <img 
                src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=100" 
                alt="Hospital Logo" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 leading-tight text-sm">مستشفى الحميات والجهاز الهضمى والكبد بقنا</h2>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Qena Fevers & Hepatic Hospital</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          <p className="text-[10px] text-slate-400 font-bold px-4 mb-4 uppercase tracking-widest">القائمة الرئيسية</p>
          
          <SidebarItem 
            icon={LayoutDashboard} 
            label="لوحة التحكم" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          
          <SidebarItem 
            icon={UserPlus} 
            label="قسم الاستقبال" 
            active={activeTab === 'reception'} 
            onClick={() => setActiveTab('reception')} 
          />
          
          <SidebarItem 
            icon={Stethoscope} 
            label="قسم الطوارئ" 
            active={activeTab === 'emergency'} 
            onClick={() => setActiveTab('emergency')} 
          />

          <p className="text-[10px] text-slate-400 font-bold px-4 mt-8 mb-4 uppercase tracking-widest">الأقسام الطبية</p>
          
          <SidebarItem 
            icon={TestTube} 
            label="المعمل والتحاليل" 
            active={activeTab === 'lab'} 
            onClick={() => setActiveTab('lab')} 
          />
          <SidebarItem 
            icon={Scan} 
            label="قسم الأشعة" 
            active={activeTab === 'radiology'} 
            onClick={() => setActiveTab('radiology')} 
          />
          <SidebarItem 
            icon={Bed} 
            label="الأقسام الداخلية" 
            active={activeTab === 'internal'} 
            onClick={() => setActiveTab('internal')} 
          />

          <p className="text-[10px] text-slate-400 font-bold px-4 mt-8 mb-4 uppercase tracking-widest">النظام</p>
          
          <button 
            onClick={() => setShowDownloadHelp(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 border border-transparent hover:border-indigo-100"
          >
            <div className="bg-indigo-100 p-1 rounded-md text-indigo-600">
              <Settings size={16} />
            </div>
            <span className="font-bold text-sm">تحميل نسخة الويندوز EXE</span>
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl mb-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-600 flex items-center justify-center font-bold">
              {user?.name[0]}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 font-bold truncate">{user?.role === 'admin' ? 'مدير النظام' : 'قسم الاستقبال'}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-rose-600 transition-colors text-sm font-bold"
          >
            <LogOut size={18} />
            خروج من النظام
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 mr-72 p-10">
        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {activeTab === 'dashboard' && 'نظرة عامة على المشفى'}
              {activeTab === 'reception' && 'إدارة قسم الاستقبال'}
              {activeTab === 'emergency' && 'إدارة الحالات الطارئة'}
              {activeTab === 'internal' && 'إدارة الأقسام الداخلية'}
              {activeTab === 'lab' && 'المعمل والتحاليل'}
              {activeTab === 'radiology' && 'قسم الأشعة'}
            </h1>
            <p className="text-slate-500 mt-1 font-medium">{format(new Date(), "eeee، d MMMM yyyy", { locale: ar })}</p>
          </div>

          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="بحث بالاسم أو الرقم القومي..."
                className="pr-12 pl-4 py-3 bg-white border border-slate-200 rounded-2xl w-80 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-500 hover:text-cyan-600 transition-all relative">
              <Bell size={24} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Content Tabs */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-10"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="مرضى اليوم" 
                  value={stats.todayPatients} 
                  icon={Users} 
                  color="bg-cyan-500" 
                  trend="+12%" 
                />
                <StatCard 
                  title="حالات الطوارئ" 
                  value={stats.emergencyCases} 
                  icon={ShieldAlert} 
                  color="bg-rose-500" 
                  trend="+5%" 
                />
                <StatCard 
                  title="حالات محولة" 
                  value={stats.transferredCases} 
                  icon={TrendingUp} 
                  color="bg-amber-500" 
                />
                <StatCard 
                  title="مرضى الأقسام الداخلية" 
                  value={stats.internalPatients} 
                  icon={Bed} 
                  color="bg-emerald-500" 
                />
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <div className="w-2 h-8 bg-cyan-500 rounded-full"></div>
                      توزيع المرضى حسب الأقسام
                    </h3>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'الاستقبال', count: patients.filter(p => p.department === 'الاستقبال').length },
                        { name: 'الطوارئ', count: patients.filter(p => p.department === 'الطوارئ').length },
                        { name: 'الأشعة', count: patients.filter(p => p.department === 'الأشعة').length },
                        { name: 'المعمل', count: patients.filter(p => p.department === 'المعمل والتحاليل').length },
                        { name: 'الداخلية', count: patients.filter(p => p.department === 'الأقسام الداخلية').length },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip 
                          cursor={{fill: '#f8fafc'}}
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', direction: 'rtl'}}
                        />
                        <Bar dataKey="count" fill="#0891b2" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                   <div className="flex justify-between items-center mb-8">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
                      معدل الزيارات الأسبوعي
                    </h3>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { day: 'السبت', visits: 45 },
                        { day: 'الأحد', visits: 52 },
                        { day: 'الاثنين', visits: 38 },
                        { day: 'الثلاثاء', visits: 65 },
                        { day: 'الأربعاء', visits: 48 },
                        { day: 'الخميس', visits: 70 },
                        { day: 'الجمعة', visits: 30 },
                      ]}>
                        <defs>
                          <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', direction: 'rtl'}} />
                        <Area type="monotone" dataKey="visits" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {(activeTab === 'reception' || activeTab === 'emergency' || activeTab === 'internal' || activeTab === 'lab' || activeTab === 'radiology') && (
            <motion.div 
              key="table"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      let dept: DepartmentType = 'الاستقبال';
                      if (activeTab === 'emergency') dept = 'الطوارئ';
                      if (activeTab === 'internal') dept = 'الأقسام الداخلية';
                      if (activeTab === 'lab') dept = 'المعمل والتحاليل';
                      if (activeTab === 'radiology') dept = 'الأشعة';
                      
                      setFormData({...formData, department: dept});
                      setShowPatientModal(true);
                    }}
                    className="flex items-center gap-2 bg-cyan-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-cyan-100 hover:bg-cyan-700 transition-all active:scale-95"
                  >
                    <Plus size={20} />
                    <span>تسجيل مريض جديد</span>
                  </button>
                  
                  <button 
                    className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-6 py-3 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                  >
                    <Printer size={20} />
                    <span>طباعة الكشف اليومي</span>
                  </button>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-500">تصفية الحالة:</span>
                  <select className="bg-white border border-slate-200 py-2 px-4 rounded-xl text-sm font-bold focus:outline-none focus:ring-1 focus:ring-cyan-500">
                    <option>الكل</option>
                    <option>انتظار</option>
                    <option>قيد الكشف</option>
                    <option>تم الانتهاء</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-right">
                  <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">رقم الملف</th>
                      <th className="px-6 py-4">اسم المريض</th>
                      <th className="px-6 py-4">تاريخ الدخول</th>
                      <th className="px-6 py-4">السن</th>
                      <th className="px-6 py-4">مدة الإقامة</th>
                      <th className="px-6 py-4">الحالة</th>
                      <th className="px-6 py-4">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPatients
                      .filter(p => {
                        if (activeTab === 'internal') return p.department === 'الأقسام الداخلية';
                        if (activeTab === 'lab') return p.department === 'المعمل والتحاليل';
                        if (activeTab === 'radiology') return p.department === 'الأشعة';
                        if (activeTab === 'reception') return p.department === 'الاستقبال';
                        if (activeTab === 'emergency') return p.department === 'الطوارئ';
                        return true;
                      })
                      .map((patient) => (
                        <tr key={patient.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-5 font-bold text-cyan-600">#{patient.serialNumber}</td>
                          <td className="px-6 py-5">
                            <div className="font-bold text-slate-800">{patient.fullName}</div>
                            <div className="text-[10px] text-slate-400 font-bold">{patient.phone}</div>
                          </td>
                          <td className="px-6 py-5 text-sm text-slate-500 font-medium">
                            {format(new Date(patient.entryDate), 'hh:mm a', { locale: ar })}
                          </td>
                          <td className="px-6 py-5 text-sm text-slate-600 font-bold">{patient.age} سنة</td>
                          <td className="px-6 py-5 text-sm text-slate-500 font-medium">
                            {calculateStayDuration(patient)}
                          </td>
                          <td className="px-6 py-5">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                              patient.status === 'انتظار' ? 'bg-amber-100 text-amber-600' : 
                              patient.status === 'قيد الكشف' ? 'bg-blue-100 text-blue-600' : 
                              patient.status === 'خروج' ? 'bg-slate-100 text-slate-600' :
                              'bg-emerald-100 text-emerald-600'
                            }`}>
                              {patient.status}
                              {patient.status === 'خروج' && patient.dischargeOutcome && ` (${patient.dischargeOutcome})`}
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              {patient.status !== 'خروج' && (
                                <button 
                                  onClick={() => {
                                    setDischargingPatient(patient);
                                    setShowDischargeModal(true);
                                  }}
                                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" title="خروج مريض"
                                >
                                  <LogOut size={18} />
                                </button>
                              )}
                              <button 
                                onClick={() => openEditModal(patient)}
                                className="p-2 text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-all" title="تعديل"
                              >
                                <Edit size={18} />
                              </button>
                              <button 
                                onClick={() => printReceipt(patient)}
                                className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="طباعة إيصال"
                              >
                                <Printer size={18} />
                              </button>
                              <button 
                                onClick={() => deletePatient(patient.id)}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" title="حذف"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    {filteredPatients.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">
                          لا يوجد مرضى مسجلين حالياً في هذا القسم
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Patient Modal */}
      <AnimatePresence>
        {showPatientModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden shadow-cyan-900/20"
            >
              <div className="bg-cyan-600 p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <UserPlus size={20} />
                  </div>
                  <h3 className="text-xl font-bold">{editingPatient ? 'تعديل بيانات مريض' : 'تسجيل مريض جديد'}</h3>
                </div>
                <button onClick={() => {setShowPatientModal(false); setEditingPatient(null);}} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <form className="p-8 space-y-6" onSubmit={handleAddPatient}>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 mr-1">اسم المريض بالكامل</label>
                    <input 
                      type="text" 
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-right"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 mr-1">رقم الهاتف</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="01xxxxxxxxx"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-right"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 mr-1">الرقم القومي</label>
                    <input 
                      type="text" 
                      maxLength={14}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all font-mono text-right"
                      value={formData.nationalId}
                      onChange={(e) => setFormData({...formData, nationalId: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 mr-1">العمر</label>
                      <input 
                        type="number" 
                        required
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-right"
                        value={formData.age}
                        onChange={(e) => setFormData({...formData, age: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 mr-1">النوع</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all font-bold text-right"
                        value={formData.gender}
                        onChange={(e) => setFormData({...formData, gender: e.target.value as 'ذكر' | 'أنثى'})}
                      >
                        <option value="ذكر">ذكر</option>
                        <option value="أنثى">أنثى</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600 mr-1">العنوان</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all text-right"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-600 mr-1">القسم المحول إليه</label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all font-bold text-right"
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value as DepartmentType})}
                    >
                      {DEPARTMENTS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  {formData.department === 'الأقسام الداخلية' && (
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600 mr-1">نوع القسم الداخلي</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all font-bold text-right"
                        value={formData.subDepartment}
                        onChange={(e) => setFormData({...formData, subDepartment: e.target.value})}
                      >
                        <option value="">اختر القسم...</option>
                        {INTERNAL_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-600 mr-1">ملاحظات الحالة</label>
                  <textarea 
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:bg-white transition-all resize-none text-right"
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="submit"
                    className="flex-1 bg-cyan-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-cyan-100 hover:bg-cyan-700 transition-all flex items-center justify-center gap-2"
                  >
                    <UserCheck size={20} />
                    <span>{editingPatient ? 'حفظ التعديلات' : 'إتمام التسجيل'}</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => {setShowPatientModal(false); setEditingPatient(null);}}
                    className="px-8 bg-slate-100 text-slate-500 font-bold py-4 rounded-xl hover:bg-slate-200 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Discharge Modal */}
      <AnimatePresence>
        {showDischargeModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-rose-600 p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <LogOut size={20} />
                  </div>
                  <h3 className="text-xl font-bold">تسجيل خروج مريض</h3>
                </div>
                <button onClick={() => {setShowDischargeModal(false); setDischargingPatient(null);}} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <form className="p-8 space-y-6" onSubmit={handleDischarge}>
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 mb-6">
                  <p className="text-rose-800 font-bold text-center">أنت على وشك تسجيل خروج المريض:</p>
                  <p className="text-rose-900 font-black text-center text-lg mt-1">{dischargingPatient?.fullName}</p>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-bold text-slate-600 mr-1">سبب الخروج والحالة</label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'معافى', label: 'معافى (شفاء)' },
                      { id: 'متوفى', label: 'متوفى' },
                      { id: 'نقله لمستشفى أخرى', label: 'نقله لمستشفى أخرى' },
                      { id: 'بناءً على طلب المريض', label: 'بناءً على طلب المريض' }
                    ].map((outcome) => (
                      <button
                        key={outcome.id}
                        type="button"
                        onClick={() => setDischargeOutcome(outcome.id as any)}
                        className={`w-full text-right px-4 py-3 rounded-xl border transition-all font-bold ${
                          dischargeOutcome === outcome.id 
                          ? 'bg-rose-600 border-rose-600 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-rose-300'
                        }`}
                      >
                        {outcome.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="submit"
                    className="flex-1 bg-rose-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all flex items-center justify-center gap-2"
                  >
                    <span>تأكيد الخروج</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => {setShowDischargeModal(false); setDischargingPatient(null);}}
                    className="flex-1 bg-slate-100 text-slate-500 font-bold py-4 rounded-xl hover:bg-slate-200 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Download Help Modal */}
      <AnimatePresence>
        {showDownloadHelp && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Settings size={22} />
                  <h3 className="text-xl font-bold">تحويل البرنامج إلى EXE</h3>
                </div>
                <button onClick={() => setShowDownloadHelp(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-700 text-sm font-medium leading-relaxed">
                  للحصول على نسخة تعمل مباشرة على الويندوز بصيغة EXE، يرجى اتباع الخطوات التالية:
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
                    <p className="text-slate-600 text-sm">قم بتحميل الكود كاملاً كملف مضغوط من قائمة **Settings &gt; Export to ZIP**.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
                    <p className="text-slate-600 text-sm">
                      تأكد من تثبيت **Node.js** (إصدار LTS) من الرابط الرسمي: 
                      <a href="https://nodejs.org" target="_blank" rel="noreferrer" className="text-indigo-600 underline ml-1 hover:text-indigo-800">nodejs.org</a>
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
                    <p className="text-slate-600 text-sm">افتح مجلد المشروع في الـ Terminal ونفذ الأوامر:</p>
                  </div>
                  <div className="bg-slate-900 text-indigo-300 p-4 rounded-xl font-mono text-xs ltr">
                    npm install<br/>
                    npm run build<br/>
                    npm run desktop:build
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-100 text-indigo-600 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">4</div>
                    <p className="text-slate-600 text-sm">ستجد الملف النهائي (EXE) في مجلد **release** داخل المشروع.</p>
                  </div>
                </div>

                <button 
                  onClick={() => setShowDownloadHelp(false)}
                  className="w-full bg-slate-100 text-slate-600 font-bold py-4 rounded-xl hover:bg-slate-200 transition-all"
                >
                  فهمت، شكراً لك
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
