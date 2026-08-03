import api from './client'
import type { TeamEventSetting, MonthlyEventSummary } from '@/types'

// 이벤트 설정
export async function getTeamEventSettings(): Promise<TeamEventSetting[]> {
  const { data } = await api.get('/team-events/settings')
  return data
}

export async function updateTeamEventSetting(id: number, setting: {
  per_person_budget?: number
  headcount?: number
  event_name?: string
}): Promise<void> {
  await api.put(`/team-events/settings/${id}`, setting)
}

// 월별 사용 내역
export async function getMonthlyEvents(year: number, month: number): Promise<MonthlyEventSummary[]> {
  const { data } = await api.get(`/team-events/monthly/${year}/${month}`)
  return data
}

export async function createTeamEventExpense(expense: {
  event_setting_id: number
  year: number
  month: number
  actual_amount: number
  actual_headcount?: number
  description?: string
  expense_date?: string
}): Promise<{ id: number }> {
  const { data } = await api.post('/team-events/expenses', expense)
  return data
}

export async function updateTeamEventExpense(id: number, expense: {
  actual_amount?: number
  actual_headcount?: number
  description?: string
  expense_date?: string
}): Promise<void> {
  await api.put(`/team-events/expenses/${id}`, expense)
}

export async function deleteTeamEventExpense(id: number): Promise<void> {
  await api.delete(`/team-events/expenses/${id}`)
}

// 연간 요약
export async function getYearlySummary(year: number): Promise<{
  year: number
  events: {
    event_type: string
    event_name: string
    monthly_budget: number
    yearly_budget: number
    total_spent: number
    completed_months: number
    remaining: number
  }[]
  total_yearly_budget: number
  total_spent: number
}> {
  const { data } = await api.get(`/team-events/summary/${year}`)
  return data
}
