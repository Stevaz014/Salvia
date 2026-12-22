export interface Appointment {
  id: number;
  title: string;
  category: string;
  appointment_date: string;
  appointment_time: string;
  doctor: string;
  location: string;
  notes: string;
  notify_telegram: boolean;
  notify_hours_before: number;
}

export interface Exam {
  id: number;
  title: string;
  category: string;
  exam_date: string;
  facility: string;
  notes: string;
  original_name: string;
  mime_type: string;
  file_size: number;
}

export interface Medication {
  id: number;
  name: string;
  dosage: string;
  category: string;
  times: string[];
  as_needed: boolean;
  active: boolean;
  notify_telegram: boolean;
  notes: string;
}

export interface MedicationLog {
  medication_id: number;
  scheduled_time: string;
}

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  expense_date: string;
  payment_method: string;
  deductible: boolean;
  notes: string;
}

export interface FoodItem {
  id: number;
  name: string;
  category: string;
  recommendation: "recommended" | "moderate";
  benefits: string;
  notes: string;
  is_custom: boolean;
}

export interface Recipe {
  id: number;
  title: string;
  meal_type: string;
  prep_minutes: number;
  ingredients: string[];
  steps: string[];
  benefits: string;
  is_favorite: boolean;
  is_custom: boolean;
}

export interface DashboardData {
  today: string;
  userName: string;
  medications: Medication[];
  takenLogs: MedicationLog[];
  upcomingAppointments: Appointment[];
  monthlyExpenses: { total: number; count: number };
  todaySymptom: { pain_level: number; energy_level: number; notes: string } | null;
  telegramConfigured: boolean;
}
