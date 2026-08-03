import { getDatabase } from '../database/connection.js';
import type { TeamEventSetting, TeamEventExpense, MonthlyEventSummary } from '../types/index.js';

// 이벤트 설정
export function getSettings(): TeamEventSetting[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM team_event_settings WHERE is_active = 1 ORDER BY id'
  ).all() as TeamEventSetting[];
}

export function updateSetting(
  id: number,
  data: { per_person_budget?: number; headcount?: number; event_name?: string }
): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (data.per_person_budget !== undefined) {
    fields.push('per_person_budget = ?');
    values.push(data.per_person_budget);
  }
  if (data.headcount !== undefined) {
    fields.push('headcount = ?');
    values.push(data.headcount);
  }
  if (data.event_name !== undefined) {
    fields.push('event_name = ?');
    values.push(data.event_name);
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now', 'localtime')");
    values.push(id);
    db.prepare(`UPDATE team_event_settings SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

// 월별 사용 내역
export function getMonthlyExpenses(year: number, month?: number): TeamEventExpense[] {
  const db = getDatabase();
  let query = 'SELECT * FROM team_event_expenses WHERE year = ?';
  const params: number[] = [year];

  if (month) {
    query += ' AND month = ?';
    params.push(month);
  }

  query += ' ORDER BY month DESC';
  return db.prepare(query).all(...params) as TeamEventExpense[];
}

export function getMonthSummary(year: number, month: number): MonthlyEventSummary[] {
  const db = getDatabase();
  const settings = getSettings();

  return settings.map(setting => {
    const expense = db.prepare(`
      SELECT * FROM team_event_expenses
      WHERE event_setting_id = ? AND year = ? AND month = ?
    `).get(setting.id, year, month) as TeamEventExpense | undefined;

    return {
      event_type: setting.event_type,
      event_name: setting.event_name,
      budget: setting.per_person_budget * setting.headcount,
      headcount: setting.headcount,
      per_person_budget: setting.per_person_budget,
      expense: expense || null
    };
  });
}

interface CreateExpenseData {
  event_setting_id: number;
  year: number;
  month: number;
  actual_amount: number;
  actual_headcount?: number;
  description?: string;
  expense_date?: string;
}

export function createExpense(data: CreateExpenseData): number {
  const db = getDatabase();
  const result = db.prepare(`
    INSERT INTO team_event_expenses
    (event_setting_id, year, month, actual_amount, actual_headcount, description, expense_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.event_setting_id,
    data.year,
    data.month,
    data.actual_amount,
    data.actual_headcount || null,
    data.description || null,
    data.expense_date || null
  );
  return result.lastInsertRowid as number;
}

export function updateExpense(id: number, data: Partial<CreateExpenseData> & { is_completed?: number }): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.actual_amount !== undefined) {
    fields.push('actual_amount = ?');
    values.push(data.actual_amount);
  }
  if (data.actual_headcount !== undefined) {
    fields.push('actual_headcount = ?');
    values.push(data.actual_headcount);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description);
  }
  if (data.expense_date !== undefined) {
    fields.push('expense_date = ?');
    values.push(data.expense_date);
  }
  if (data.is_completed !== undefined) {
    fields.push('is_completed = ?');
    values.push(data.is_completed);
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now', 'localtime')");
    values.push(id);
    db.prepare(`UPDATE team_event_expenses SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteExpense(id: number): void {
  const db = getDatabase();
  db.prepare('DELETE FROM team_event_expenses WHERE id = ?').run(id);
}

// 연간 요약
export function getYearlySummary(year: number) {
  const db = getDatabase();
  const settings = getSettings();

  const summary = settings.map(setting => {
    const monthlyBudget = setting.per_person_budget * setting.headcount;
    const yearlyBudget = monthlyBudget * 12;

    const spent = db.prepare(`
      SELECT COALESCE(SUM(actual_amount), 0) as total
      FROM team_event_expenses
      WHERE event_setting_id = ? AND year = ?
    `).get(setting.id, year) as { total: number };

    const completedMonths = db.prepare(`
      SELECT COUNT(*) as count
      FROM team_event_expenses
      WHERE event_setting_id = ? AND year = ?
    `).get(setting.id, year) as { count: number };

    return {
      event_type: setting.event_type,
      event_name: setting.event_name,
      monthly_budget: monthlyBudget,
      yearly_budget: yearlyBudget,
      total_spent: spent.total,
      completed_months: completedMonths.count,
      remaining: yearlyBudget - spent.total
    };
  });

  return {
    year,
    events: summary,
    total_yearly_budget: summary.reduce((sum, e) => sum + e.yearly_budget, 0),
    total_spent: summary.reduce((sum, e) => sum + e.total_spent, 0)
  };
}
