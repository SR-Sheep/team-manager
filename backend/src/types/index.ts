// 운영비 관련 타입
export interface BudgetSetting {
  id: number;
  fiscal_year: number;
  total_budget: number;
  created_at: string;
  updated_at: string;
}

export interface BudgetExpense {
  id: number;
  budget_setting_id: number;
  expense_date: string;
  category: string;
  description: string | null;
  amount: number;
  created_at: string;
  updated_at: string;
}

export interface BudgetCategory {
  id: number;
  name: string;
  description: string | null;
  is_active: number;
  created_at: string;
}

export interface BudgetSummary {
  fiscal_year: number;
  total_budget: number;
  total_spent: number;
  remaining: number;
  expense_count: number;
}

// 회식비 관련 타입
export interface TeamEventSetting {
  id: number;
  event_type: string;
  event_name: string;
  per_person_budget: number;
  headcount: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface TeamEventExpense {
  id: number;
  event_setting_id: number;
  year: number;
  month: number;
  actual_amount: number;
  actual_headcount: number | null;
  description: string | null;
  expense_date: string | null;
  is_completed: number;
  created_at: string;
  updated_at: string;
}

export interface MonthlyEventSummary {
  event_type: string;
  event_name: string;
  budget: number;
  headcount: number;
  per_person_budget: number;
  expense: TeamEventExpense | null;
}

// 비품 관련 타입
export interface EquipmentCategory {
  id: number;
  name: string;
  description: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface EquipmentCategoryField {
  id: number;
  category_id: number;
  field_name: string;
  field_key: string;
  field_type: 'text' | 'number' | 'date' | 'select' | 'boolean';
  field_options: string | null;
  is_required: number;
  display_order: number;
  created_at: string;
}

export interface EquipmentItem {
  id: number;
  category_id: number;
  name: string;
  asset_number: string | null;
  location: string | null;
  status: 'active' | 'maintenance' | 'disposed';
  purchase_date: string | null;
  purchase_price: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface EquipmentFieldValue {
  id: number;
  equipment_id: number;
  field_id: number;
  field_value: string | null;
  created_at: string;
  updated_at: string;
}

export interface EquipmentItemWithFields extends EquipmentItem {
  category_name: string;
  custom_fields: Record<string, string | null>;
}
