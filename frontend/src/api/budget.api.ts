import api from './client'
import type { BudgetSetting, BudgetExpense, BudgetCategory, BudgetSummary } from '@/types'

// 예산 설정
export async function getBudgetSettings(): Promise<BudgetSetting[]> {
  const { data } = await api.get('/budget/settings')
  return data
}

export async function getBudgetSettingByYear(year: number): Promise<BudgetSetting> {
  const { data } = await api.get(`/budget/settings/${year}`)
  return data
}

export async function createBudgetSetting(fiscal_year: number, total_budget: number): Promise<{ id: number }> {
  const { data } = await api.post('/budget/settings', { fiscal_year, total_budget })
  return data
}

export async function updateBudgetSetting(id: number, total_budget: number): Promise<void> {
  await api.put(`/budget/settings/${id}`, { total_budget })
}

// 지출 내역
export async function getBudgetExpenses(year?: number, category?: string): Promise<BudgetExpense[]> {
  const params = new URLSearchParams()
  if (year) params.append('year', year.toString())
  if (category) params.append('category', category)
  const { data } = await api.get(`/budget/expenses?${params}`)
  return data
}

export async function createBudgetExpense(expense: {
  budget_setting_id: number
  expense_date: string
  category: string
  description?: string
  amount: number
}): Promise<{ id: number }> {
  const { data } = await api.post('/budget/expenses', expense)
  return data
}

export async function updateBudgetExpense(id: number, expense: Partial<{
  expense_date: string
  category: string
  description: string
  amount: number
}>): Promise<void> {
  await api.put(`/budget/expenses/${id}`, expense)
}

export async function deleteBudgetExpense(id: number): Promise<void> {
  await api.delete(`/budget/expenses/${id}`)
}

// 카테고리
export async function getBudgetCategories(): Promise<BudgetCategory[]> {
  const { data } = await api.get('/budget/categories')
  return data
}

export async function createBudgetCategory(name: string, description?: string): Promise<{ id: number }> {
  const { data } = await api.post('/budget/categories', { name, description })
  return data
}

// 요약
export async function getBudgetSummary(year?: number): Promise<BudgetSummary> {
  const url = year ? `/budget/summary/${year}` : '/budget/summary'
  const { data } = await api.get(url)
  return data
}
