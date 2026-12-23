import { supabase } from './supabase';

export type AppThemeKey = 'midnight-violet' | 'slate-emerald' | 'ocean-blue' | 'light-clean';
export type ReceiptThemeKey = 'classic' | 'bold-modern' | 'compact-minimal';

export interface AppSettings {
  id: number;
  app_theme: AppThemeKey;
  receipt_theme: ReceiptThemeKey;
  receipt_blessing: string;
  receipt_store_name: string;
  receipt_subtitle: string;
  receipt_upi_id: string;
  receipt_upi_name: string;
  receipt_footer: string;
  receipt_attribution: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  is_active: boolean;
  created_at?: string;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 1,
  app_theme: 'midnight-violet',
  receipt_theme: 'classic',
  receipt_blessing: '|| श्री रेणुका माता प्रसन्न ||',
  receipt_store_name: 'SHREE JI COLLECTION',
  receipt_subtitle: 'Garment Clothing Shop',
  receipt_upi_id: 'paytm.s1kcjt4@pty',
  receipt_upi_name: 'SHREE JI COLLECTION',
  receipt_footer: 'Thank You for Your Visit!',
  receipt_attribution: 'Software by MithTechX',
};

export const FALLBACK_STAFF = ['Rahul', 'Akash', 'Pavan', 'Junaid', 'Sales 5'];

export async function fetchAppSettings(): Promise<AppSettings> {
  try {
    const { data, error } = await supabase
      .from('app_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_APP_SETTINGS;
    return { ...DEFAULT_APP_SETTINGS, ...data } as AppSettings;
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export async function fetchActiveStaff(): Promise<StaffMember[]> {
  try {
    const { data, error } = await supabase
      .from('staff')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK_STAFF.map((name, i) => ({
        id: `fallback-${i}`,
        name,
        role: 'Salesman',
        is_active: true,
      }));
    }
    return data as StaffMember[];
  } catch {
    return FALLBACK_STAFF.map((name, i) => ({
      id: `fallback-${i}`,
      name,
      role: 'Salesman',
      is_active: true,
    }));
  }
}

export async function fetchAllStaff(): Promise<StaffMember[]> {
  const { data, error } = await supabase
    .from('staff')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []) as StaffMember[];
}
