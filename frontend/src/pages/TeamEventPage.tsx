import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  getTeamEventSettings,
  getMonthlyEvents,
  updateTeamEventSetting,
  createTeamEventExpense,
  updateTeamEventExpense,
  deleteTeamEventExpense,
} from '@/api/teamEvent.api'
import { formatCurrency } from '@/lib/utils'
import { Settings, Check, X, Pencil, Trash2 } from 'lucide-react'
import type { TeamEventSetting, MonthlyEventSummary } from '@/types'

const months = [
  { value: 1, label: '1월' },
  { value: 2, label: '2월' },
  { value: 3, label: '3월' },
  { value: 4, label: '4월' },
  { value: 5, label: '5월' },
  { value: 6, label: '6월' },
  { value: 7, label: '7월' },
  { value: 8, label: '8월' },
  { value: 9, label: '9월' },
  { value: 10, label: '10월' },
  { value: 11, label: '11월' },
  { value: 12, label: '12월' },
]

export default function TeamEventPage() {
  const currentDate = new Date()
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isExpenseOpen, setIsExpenseOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<MonthlyEventSummary | null>(null)
  const [editingSetting, setEditingSetting] = useState<TeamEventSetting | null>(null)

  const queryClient = useQueryClient()

  const { data: settings } = useQuery({
    queryKey: ['team-event-settings'],
    queryFn: getTeamEventSettings,
  })

  const { data: monthlyEvents } = useQuery({
    queryKey: ['monthly-events', selectedYear, selectedMonth],
    queryFn: () => getMonthlyEvents(selectedYear, selectedMonth),
  })

  const updateSettingMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateTeamEventSetting>[1] }) =>
      updateTeamEventSetting(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-event-settings'] })
      queryClient.invalidateQueries({ queryKey: ['monthly-events'] })
      setIsSettingsOpen(false)
      setEditingSetting(null)
    },
  })

  const createExpenseMutation = useMutation({
    mutationFn: createTeamEventExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthly-events'] })
      setIsExpenseOpen(false)
      setSelectedEvent(null)
    },
  })

  const updateExpenseMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateTeamEventExpense>[1] }) =>
      updateTeamEventExpense(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthly-events'] })
      setIsExpenseOpen(false)
      setSelectedEvent(null)
    },
  })

  const deleteExpenseMutation = useMutation({
    mutationFn: deleteTeamEventExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthly-events'] })
    },
  })

  const handleOpenExpense = (event: MonthlyEventSummary) => {
    setSelectedEvent(event)
    setIsExpenseOpen(true)
  }

  const handleSubmitExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const setting = settings?.find(s => s.event_type === selectedEvent?.event_type)
    if (!setting) return

    const data = {
      actual_amount: parseFloat(formData.get('actual_amount') as string),
      actual_headcount: parseInt(formData.get('actual_headcount') as string) || undefined,
      description: formData.get('description') as string || undefined,
      expense_date: formData.get('expense_date') as string || undefined,
    }

    if (selectedEvent?.expense) {
      updateExpenseMutation.mutate({ id: selectedEvent.expense.id, data })
    } else {
      createExpenseMutation.mutate({
        event_setting_id: setting.id,
        year: selectedYear,
        month: selectedMonth,
        ...data,
      })
    }
  }

  const handleDeleteExpense = (id: number) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      deleteExpenseMutation.mutate(id)
    }
  }

  const handleEditSetting = (setting: TeamEventSetting) => {
    setEditingSetting(setting)
    setIsSettingsOpen(true)
  }

  const handleSubmitSetting = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingSetting) return

    const formData = new FormData(e.currentTarget)
    updateSettingMutation.mutate({
      id: editingSetting.id,
      data: {
        per_person_budget: parseFloat(formData.get('per_person_budget') as string),
        headcount: parseInt(formData.get('headcount') as string),
      },
    })
  }

  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i)

  return (
    <div className="space-y-6">
      {/* 월 선택 */}
      <Card>
        <CardHeader>
          <CardTitle>기간 선택</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select
              value={selectedYear.toString()}
              onValueChange={(v) => setSelectedYear(parseInt(v))}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}년
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedMonth.toString()}
              onValueChange={(v) => setSelectedMonth(parseInt(v))}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month) => (
                  <SelectItem key={month.value} value={month.value.toString()}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* 이벤트 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {monthlyEvents?.map((event) => (
          <Card key={event.event_type}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">{event.event_name}</CardTitle>
              {event.expense ? (
                <Check className="w-5 h-5 text-green-500" />
              ) : (
                <X className="w-5 h-5 text-gray-300" />
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">예산</span>
                  <span className="font-medium">{formatCurrency(event.budget)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">인원</span>
                  <span>{event.headcount}명</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">인당</span>
                  <span>{formatCurrency(event.per_person_budget)}</span>
                </div>

                {event.expense && (
                  <>
                    <hr />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">실제 사용</span>
                      <span className="font-medium text-blue-600">
                        {formatCurrency(event.expense.actual_amount)}
                      </span>
                    </div>
                    {event.expense.actual_headcount && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">실제 인원</span>
                        <span>{event.expense.actual_headcount}명</span>
                      </div>
                    )}
                    {event.expense.description && (
                      <p className="text-sm text-muted-foreground">
                        {event.expense.description}
                      </p>
                    )}
                  </>
                )}

                <div className="flex gap-2 mt-4">
                  <Button
                    variant={event.expense ? 'outline' : 'default'}
                    size="sm"
                    className="flex-1"
                    onClick={() => handleOpenExpense(event)}
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    {event.expense ? '수정' : '등록'}
                  </Button>
                  {event.expense && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteExpense(event.expense!.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 설정 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>이벤트 설정</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {settings?.map((setting) => (
              <div
                key={setting.id}
                className="p-4 border rounded-lg flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{setting.event_name}</p>
                  <p className="text-sm text-muted-foreground">
                    {setting.headcount}명 x {formatCurrency(setting.per_person_budget)}
                  </p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleEditSetting(setting)}>
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 사용 내역 등록/수정 다이얼로그 */}
      <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedEvent?.event_name} - {selectedMonth}월 {selectedEvent?.expense ? '수정' : '등록'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitExpense}>
            <div className="space-y-4">
              <div>
                <Label>예산</Label>
                <p className="text-lg font-medium">
                  {selectedEvent ? formatCurrency(selectedEvent.budget) : '-'}
                </p>
              </div>
              <div>
                <Label htmlFor="actual_amount">실제 사용 금액</Label>
                <Input
                  id="actual_amount"
                  name="actual_amount"
                  type="number"
                  defaultValue={selectedEvent?.expense?.actual_amount || selectedEvent?.budget || ''}
                  required
                />
              </div>
              <div>
                <Label htmlFor="actual_headcount">실제 참여 인원</Label>
                <Input
                  id="actual_headcount"
                  name="actual_headcount"
                  type="number"
                  defaultValue={selectedEvent?.expense?.actual_headcount || selectedEvent?.headcount || ''}
                />
              </div>
              <div>
                <Label htmlFor="expense_date">사용 일자</Label>
                <Input
                  id="expense_date"
                  name="expense_date"
                  type="date"
                  defaultValue={selectedEvent?.expense?.expense_date || ''}
                />
              </div>
              <div>
                <Label htmlFor="description">설명</Label>
                <Input
                  id="description"
                  name="description"
                  defaultValue={selectedEvent?.expense?.description || ''}
                  placeholder="장소, 메모 등"
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsExpenseOpen(false)}>
                취소
              </Button>
              <Button type="submit">{selectedEvent?.expense ? '수정' : '등록'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 설정 수정 다이얼로그 */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSetting?.event_name} 설정</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitSetting}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="headcount">인원 수</Label>
                <Input
                  id="headcount"
                  name="headcount"
                  type="number"
                  defaultValue={editingSetting?.headcount || ''}
                  required
                />
              </div>
              <div>
                <Label htmlFor="per_person_budget">인당 예산</Label>
                <Input
                  id="per_person_budget"
                  name="per_person_budget"
                  type="number"
                  defaultValue={editingSetting?.per_person_budget || ''}
                  required
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsSettingsOpen(false)}>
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
