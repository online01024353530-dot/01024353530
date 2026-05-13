export interface Patient {
  id: string;
  serialNumber: number;
  fullName: string;
  entryDate: string;
  dischargeDate?: string;
  phone: string;
  nationalId: string;
  age: number;
  gender: 'ذكر' | 'أنثى';
  address: string;
  notes: string;
  department: DepartmentType;
  subDepartment?: string;
  status: 'انتظار' | 'قيد الكشف' | 'تم الانتهاء' | 'تحويل' | 'خروج';
  dischargeOutcome?: 'متوفى' | 'معافى' | 'نقله لمستشفى أخرى' | 'بناءً على طلب المريض';
}

export type DepartmentType = 'الاستقبال' | 'الطوارئ' | 'الأشعة' | 'المعمل والتحاليل' | 'مركز الفيروسات' | 'قسم المناظير' | 'الأقسام الداخلية';

export type InternalDeptType = 'رجالي' | 'حريمي' | 'تأميني' | 'عزل' | 'كبد مجاني' | 'كبد اقتصادي' | 'الرعاية المركزة';

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'reception';
  name: string;
}

export interface AppStats {
  todayPatients: number;
  emergencyCases: number;
  transferredCases: number;
  internalPatients: number;
}

declare global {
  interface Window {
    electronAPI?: {
      saveData: (data: any) => Promise<{ success: boolean; error?: string }>;
      loadData: () => Promise<any[]>;
    };
  }
}
