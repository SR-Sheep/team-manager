import { getDatabase } from '../database/connection.js';
import type { BudgetSetting, BudgetExpense, BudgetCategory, BudgetSummary } from '../types/index.js';

// 예산 설정
export function getAllSettings(): BudgetSetting[] {
  const db = getDatabase();
  return db.prepare('SELECT * FROM budget_settings ORDER BY fiscal_year DESC').all() as BudgetSetting[];
}

export function getSettingByYear(year: number): BudgetSetting | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM budget_settings WHERE fiscal_year = ?').get(year) as BudgetSetting | undefined;
}

export function createSetting(fiscal_year: number, total_budget: number): number {
  const db = getDatabase();
  const result = db.prepare(
    'INSERT INTO budget_settings (fiscal_year, total_budget) VALUES (?, ?)'
  ).run(fiscal_year, total_budget);
  return result.lastInsertRowid as number;
}

export function updateSetting(id: number, total_budget: number): void {
  const db = getDatabase();
  db.prepare(
    "UPDATE budget_settings SET total_budget = ?, updated_at = datetime('now', 'localtime') WHERE id = ?"
  ).run(total_budget, id);
}

// 지출 내역
export function getExpenses(year?: number, category?: string): BudgetExpense[] {
  const db = getDatabase();
  let query = `
    SELECT e.* FROM budget_expenses e
    JOIN budget_settings s ON e.budget_setting_id = s.id
    WHERE 1=1
  `;
  const params: (number | string)[] = [];

  if (year) {
    query += ' AND s.fiscal_year = ?';
    params.push(year);
  }
  if (category) {
    query += ' AND e.category = ?';
    params.push(category);
  }

  query += ' ORDER BY e.expense_date DESC';
  return db.prepare(query).all(...params) as BudgetExpense[];
}

export function getExpenseById(id: number): BudgetExpense | undefined {
  const db = getDatabase();
  return db.prepare('SELECT * FROM budget_expenses WHERE id = ?').get(id) as BudgetExpense | undefined;
}

interface CreateExpenseData {
  budget_setting_id: number;
  expense_date: string;
  category: string;
  description?: string;
  amount: number;
}

export function createExpense(data: CreateExpenseData): number {
  const db = getDatabase();
  const result = db.prepare(`
    INSERT INTO budget_expenses (budget_setting_id, expense_date, category, description, amount)
    VALUES (?, ?, ?, ?, ?)
  `).run(data.budget_setting_id, data.expense_date, data.category, data.description || null, data.amount);
  return result.lastInsertRowid as number;
}

export function updateExpense(id: number, data: Partial<CreateExpenseData>): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.expense_date !== undefined) {
    fields.push('expense_date = ?');
    values.push(data.expense_date);
  }
  if (data.category !== undefined) {
    fields.push('category = ?');
    values.push(data.category);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description);
  }
  if (data.amount !== undefined) {
    fields.push('amount = ?');
    values.push(data.amount);
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now', 'localtime')");
    values.push(id);
    db.prepare(`UPDATE budget_expenses SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteExpense(id: number): void {
  const db = getDatabase();
  db.prepare('DELETE FROM budget_expenses WHERE id = ?').run(id);
}

// 카테고리
export function getCategories(): BudgetCategory[] {
  const db = getDatabase();
  return db.prepare('SELECT * FROM budget_categories WHERE is_active = 1 ORDER BY name').all() as BudgetCategory[];
}

export function createCategory(name: string, description?: string): number {
  const db = getDatabase();
  const result = db.prepare(
    'INSERT INTO budget_categories (name, description) VALUES (?, ?)'
  ).run(name, description || null);
  return result.lastInsertRowid as number;
}

export function updateCategory(id: number, data: { name?: string; description?: string; is_active?: number }): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description);
  }
  if (data.is_active !== undefined) {
    fields.push('is_active = ?');
    values.push(data.is_active);
  }

  if (fields.length > 0) {
    values.push(id);
    db.prepare(`UPDATE budget_categories SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteCategory(id: number): void {
  const db = getDatabase();
  db.prepare('UPDATE budget_categories SET is_active = 0 WHERE id = ?').run(id);
}

// 요약
export function getSummary(year: number): BudgetSummary {
  const db = getDatabase();

  const setting = db.prepare(
    'SELECT * FROM budget_settings WHERE fiscal_year = ?'
  ).get(year) as BudgetSetting | undefined;

  if (!setting) {
    return {
      fiscal_year: year,
      total_budget: 0,
      total_spent: 0,
      remaining: 0,
      expense_count: 0
    };
  }

  const expenseStats = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total_spent, COUNT(*) as expense_count
    FROM budget_expenses
    WHERE budget_setting_id = ?
  `).get(setting.id) as { total_spent: number; expense_count: number };

  return {
    fiscal_year: year,
    total_budget: setting.total_budget,
    total_spent: expenseStats.total_spent,
    remaining: setting.total_budget - expenseStats.total_spent,
    expense_count: expenseStats.expense_count
  };
}
