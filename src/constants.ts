import { DepartmentType, InternalDeptType } from './types';

export const DEPARTMENTS: { id: string; name: DepartmentType; icon: string }[] = [
  { id: 'reception', name: 'الاستقبال', icon: 'UserPlus' },
  { id: 'emergency', name: 'الطوارئ', icon: 'Stethoscope' },
  { id: 'radiology', name: 'الأشعة', icon: 'Scan' },
  { id: 'lab', name: 'المعمل والتحاليل', icon: 'TestTube' },
  { id: 'hepatitis', name: 'مركز الفيروسات', icon: 'ShieldAlert' },
  { id: 'endoscopy', name: 'قسم المناظير', icon: 'Activity' },
  { id: 'internal', name: 'الأقسام الداخلية', icon: 'Bed' },
];

export const INTERNAL_DEPARTMENTS: InternalDeptType[] = [
  'رجالي',
  'حريمي',
  'تأميني',
  'عزل',
  'كبد مجاني',
  'كبد اقتصادي',
  'الرعاية المركزة'
];

export const APP_COLORS = {
  primary: '#0891b2', // Cyan 600
  secondary: '#0e7490', // Cyan 700
  accent: '#f0f9ff', // Blue 50
  danger: '#e11d48', // Rose 600
  success: '#10b981', // Emerald 500
};
