import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getBudgetSummary,
  getBudgetExpenses,
  getBudgetCategories,
  getBudgetSettings,
  createBudgetExpense,
  updateBudgetExpense,
  deleteBudgetExpense,
  updateBudgetSetting,
} from '@/api/budget.api'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Plus, Pencil, Trash2, Settings } from 'lucide-react'
import type { BudgetExpense } from '@/types'

export default function BudgetPage() {
  const currentYear = new Date().getFullYear()
  const queryClient = useQueryClient()

  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false)
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<BudgetExpense | null>(null)

  const { data: summary } = useQuery({
    queryKey: ['budget-summary', currentYear],
    queryFn: () => getBudgetSummary(currentYear),
  })

  const { data: expenses } = useQuery({
    queryKey: ['budget-expenses', currentYear],
    queryFn: () => getBudgetExpenses(currentYear),
  })

  const { data: categories } = useQuery({
    queryKey: ['budget-categories'],
    queryFn: getBudgetCategories,
  })

  const { data: settings } = useQuery({
    queryKey: ['budget-settings'],
    queryFn: getBudgetSettings,
  })

  const createMutation = useMutation({
    mutationFn: createBudgetExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-expenses'] })
      queryClient.invalidateQueries({ queryKey: ['budget-summary'] })
      setIsExpenseDialogOpen(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateBudgetExpense>[1] }) =>
      updateBudgetExpense(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-expenses'] })
      queryClient.invalidateQueries({ queryKey: ['budget-summary'] })
      setIsExpenseDialogOpen(false)
      setEditingExpense(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteBudgetExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-expenses'] })
      queryClient.invalidateQueries({ queryKey: ['budget-summary'] })
    },
  })

  const updateSettingMutation = useMutation({
    mutationFn: ({ id, budget }: { id: number; budget: number }) =>
      updateBudgetSetting(id, budget),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-summary'] })
      queryClient.invalidateQueries({ queryKey: ['budget-settings'] })
      setIsSettingsDialogOpen(false)
    },
  })

  const handleSubmitExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = {
      expense_date: formData.get('expense_date') as string,
      category: formData.get('category') as string,
      description: formData.get('description') as string,
      amount: parseFloat(formData.get('amount') as string),
    }

    if (editingExpense) {
      updateMutation.mutate({ id: editingExpense.id, data })
    } else {
      const currentSetting = settings?.find(s => s.fiscal_year === currentYear)
      if (currentSetting) {
        createMutation.mutate({ ...data, budget_setting_id: currentSetting.id })
      }
    }
  }

  const handleEditExpense = (expense: BudgetExpense) => {
    setEditingExpense(expense)
    setIsExpenseDialogOpen(true)
  }

  const handleDeleteExpense = (id: number) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleUpdateBudget = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const budget = parseFloat(formData.get('total_budget') as string)
    const currentSetting = settings?.find(s => s.fiscal_year === currentYear)
    if (currentSetting) {
      updateSettingMutation.mutate({ id: currentSetting.id, budget })
    }
  }

  const usagePercent = summary ? (summary.total_spent / summary.total_budget) * 100 : 0

  return (
    <div className="space-y-6">
      {/* 예산 요약 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{currentYear}년 운영비 현황</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setIsSettingsDialogOpen(true)}>
            <Settings className="w-4 h-4 mr-2" />
            예산 설정
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-muted-foreground">총 예산</p>
              <p className="text-xl font-bold text-blue-600">
                {summary ? formatCurrency(summary.total_budget) : '-'}
              </p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-muted-foreground">사용 금액</p>
              <p className="text-xl font-bold text-red-600">
                {summary ? formatCurrency(summary.total_spent) : '-'}
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-muted-foreground">잔액</p>
              <p className="text-xl font-bold text-green-600">
                {summary ? formatCurrency(summary.remaining) : '-'}
              </p>
            </div>
          </div>
          <Progress value={Math.min(usagePercent, 100)} className="h-3" />
          <p className="text-sm text-center text-muted-foreground mt-2">
            {usagePercent.toFixed(1)}% 사용
          </p>
        </CardContent>
      </Card>

      {/* 지출 내역 */}
      <Tabs defaultValue="expenses">
        <TabsList>
          <TabsTrigger value="expenses">지출 내역</TabsTrigger>
          <TabsTrigger value="categories">카테고리 관리</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>지출 내역</CardTitle>
              <Button onClick={() => { setEditingExpense(null); setIsExpenseDialogOpen(true) }}>
                <Plus className="w-4 h-4 mr-2" />
                지출 등록
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>날짜</TableHead>
                    <TableHead>카테고리</TableHead>
                    <TableHead>설명</TableHead>
                    <TableHead className="text-right">금액</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses?.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>{formatDate(expense.expense_date)}</TableCell>
                      <TableCell>{expense.category}</TableCell>
                      <TableCell>{expense.description || '-'}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(expense.amount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditExpense(expense)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteExpense(expense.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!expenses || expenses.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        등록된 지출이 없습니다.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>지출 카테고리</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {categories?.map((cat) => (
                  <div key={cat.id} className="p-4 border rounded-lg">
                    <p className="font-medium">{cat.name}</p>
                    {cat.description && (
                      <p className="text-sm text-muted-foreground">{cat.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 지출 등록/수정 다이얼로그 */}
      <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingExpense ? '지출 수정' : '지출 등록'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitExpense}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="expense_date">날짜</Label>
                <Input
                  id="expense_date"
                  name="expense_date"
                  type="date"
                  defaultValue={editingExpense?.expense_date || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <Label htmlFor="category">카테고리</Label>
                <Select name="category" defaultValue={editingExpense?.category || ''} required>
                  <SelectTrigger>
                    <SelectValue placeholder="카테고리 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="amount">금액</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  defaultValue={editingExpense?.amount || ''}
                  placeholder="금액을 입력하세요"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">설명</Label>
                <Input
                  id="description"
                  name="description"
                  defaultValue={editingExpense?.description || ''}
                  placeholder="설명을 입력하세요"
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsExpenseDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">
                {editingExpense ? '수정' : '등록'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 예산 설정 다이얼로그 */}
      <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentYear}년 예산 설정</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateBudget}>
            <div>
              <Label htmlFor="total_budget">총 예산</Label>
              <Input
                id="total_budget"
                name="total_budget"
                type="number"
                defaultValue={summary?.total_budget || 10000000}
                required
              />
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsSettingsDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">저장</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
