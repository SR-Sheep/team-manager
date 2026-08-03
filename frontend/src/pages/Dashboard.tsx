import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { getBudgetSummary } from '@/api/budget.api'
import { getYearlySummary } from '@/api/teamEvent.api'
import { getEquipmentStats } from '@/api/equipment.api'
import { formatCurrency } from '@/lib/utils'
import { Wallet, Users, Package, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const { data: budgetSummary } = useQuery({
    queryKey: ['budget-summary'],
    queryFn: () => getBudgetSummary(currentYear),
  })

  const { data: eventSummary } = useQuery({
    queryKey: ['team-event-summary', currentYear],
    queryFn: () => getYearlySummary(currentYear),
  })

  const { data: equipmentStats } = useQuery({
    queryKey: ['equipment-stats'],
    queryFn: getEquipmentStats,
  })

  const budgetUsagePercent = budgetSummary
    ? (budgetSummary.total_spent / budgetSummary.total_budget) * 100
    : 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 운영비 요약 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">운영비 잔액</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {budgetSummary ? formatCurrency(budgetSummary.remaining) : '-'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              총 예산: {budgetSummary ? formatCurrency(budgetSummary.total_budget) : '-'}
            </p>
          </CardContent>
        </Card>

        {/* 이번 달 회식비 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">이번 달 회식비</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {eventSummary ? formatCurrency(eventSummary.events.reduce((sum, e) => sum + e.monthly_budget, 0)) : '-'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentMonth}월 예산
            </p>
          </CardContent>
        </Card>

        {/* 비품 현황 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">등록된 비품</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {equipmentStats?.total_items ?? '-'}개
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              총 자산가치: {equipmentStats ? formatCurrency(equipmentStats.total_value) : '-'}
            </p>
          </CardContent>
        </Card>

        {/* 지출 건수 */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">올해 지출 건수</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {budgetSummary?.expense_count ?? '-'}건
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {currentYear}년 운영비 지출
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 예산 사용 현황 */}
      <Card>
        <CardHeader>
          <CardTitle>운영비 사용 현황</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span>사용: {budgetSummary ? formatCurrency(budgetSummary.total_spent) : '-'}</span>
              <span>잔액: {budgetSummary ? formatCurrency(budgetSummary.remaining) : '-'}</span>
            </div>
            <Progress value={Math.min(budgetUsagePercent, 100)} />
            <p className="text-sm text-muted-foreground text-center">
              {budgetUsagePercent.toFixed(1)}% 사용
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 회식비 현황 */}
      <Card>
        <CardHeader>
          <CardTitle>{currentYear}년 회식비 현황</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {eventSummary?.events.map((event) => (
              <div key={event.event_type} className="p-4 border rounded-lg">
                <h4 className="font-medium">{event.event_name}</h4>
                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                  <p>월 예산: {formatCurrency(event.monthly_budget)}</p>
                  <p>사용: {formatCurrency(event.total_spent)}</p>
                  <p>완료: {event.completed_months}/12개월</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 비품 카테고리별 현황 */}
      {equipmentStats && equipmentStats.by_category.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>비품 카테고리별 현황</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {equipmentStats.by_category.map((cat) => (
                <div key={cat.name} className="p-4 border rounded-lg text-center">
                  <p className="font-medium">{cat.name}</p>
                  <p className="text-2xl font-bold mt-1">{cat.count}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
