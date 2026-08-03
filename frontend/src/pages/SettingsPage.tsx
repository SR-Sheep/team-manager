import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getBudgetSettings, getBudgetCategories, createBudgetSetting, updateBudgetSetting, createBudgetCategory } from '@/api/budget.api'
import { getTeamEventSettings, updateTeamEventSetting } from '@/api/teamEvent.api'
import { getEquipmentCategories, getCategoryFields, createEquipmentCategory, createCategoryField, deleteCategoryField } from '@/api/equipment.api'
import { formatCurrency } from '@/lib/utils'
import { Plus, Pencil, Trash2, Save } from 'lucide-react'
import type { TeamEventSetting, EquipmentCategory, EquipmentCategoryField } from '@/types'

export default function SettingsPage() {
  const currentYear = new Date().getFullYear()
  const queryClient = useQueryClient()

  // 운영비 설정 상태
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)

  // 회식비 설정 상태
  const [editingEvent, setEditingEvent] = useState<TeamEventSetting | null>(null)
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false)

  // 비품 카테고리 상태
  const [selectedEquipmentCategory, setSelectedEquipmentCategory] = useState<number | null>(null)
  const [isEquipmentCategoryDialogOpen, setIsEquipmentCategoryDialogOpen] = useState(false)
  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false)
  const [categoryFields, setCategoryFields] = useState<EquipmentCategoryField[]>([])

  // 데이터 조회
  const { data: budgetSettings } = useQuery({
    queryKey: ['budget-settings'],
    queryFn: getBudgetSettings,
  })

  const { data: budgetCategories } = useQuery({
    queryKey: ['budget-categories'],
    queryFn: getBudgetCategories,
  })

  const { data: teamEventSettings } = useQuery({
    queryKey: ['team-event-settings'],
    queryFn: getTeamEventSettings,
  })

  const { data: equipmentCategories } = useQuery({
    queryKey: ['equipment-categories'],
    queryFn: getEquipmentCategories,
  })

  // 운영비 mutations
  const createBudgetSettingMutation = useMutation({
    mutationFn: ({ year, budget }: { year: number; budget: number }) =>
      createBudgetSetting(year, budget),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-settings'] })
      setIsBudgetDialogOpen(false)
    },
  })

  const updateBudgetSettingMutation = useMutation({
    mutationFn: ({ id, budget }: { id: number; budget: number }) =>
      updateBudgetSetting(id, budget),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-settings'] })
      queryClient.invalidateQueries({ queryKey: ['budget-summary'] })
    },
  })

  const createBudgetCategoryMutation = useMutation({
    mutationFn: ({ name, description }: { name: string; description?: string }) =>
      createBudgetCategory(name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget-categories'] })
      setIsCategoryDialogOpen(false)
    },
  })

  // 회식비 mutations
  const updateEventSettingMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateTeamEventSetting>[1] }) =>
      updateTeamEventSetting(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-event-settings'] })
      queryClient.invalidateQueries({ queryKey: ['monthly-events'] })
      setIsEventDialogOpen(false)
      setEditingEvent(null)
    },
  })

  // 비품 카테고리 mutations
  const createEquipmentCategoryMutation = useMutation({
    mutationFn: ({ name, description }: { name: string; description?: string }) =>
      createEquipmentCategory(name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-categories'] })
      setIsEquipmentCategoryDialogOpen(false)
    },
  })

  const createFieldMutation = useMutation({
    mutationFn: ({ categoryId, field }: { categoryId: number; field: Parameters<typeof createCategoryField>[1] }) =>
      createCategoryField(categoryId, field),
    onSuccess: () => {
      if (selectedEquipmentCategory) {
        getCategoryFields(selectedEquipmentCategory).then(setCategoryFields)
      }
      setIsFieldDialogOpen(false)
    },
  })

  const deleteFieldMutation = useMutation({
    mutationFn: deleteCategoryField,
    onSuccess: () => {
      if (selectedEquipmentCategory) {
        getCategoryFields(selectedEquipmentCategory).then(setCategoryFields)
      }
    },
  })

  // 핸들러
  const handleSelectEquipmentCategory = (categoryId: number) => {
    setSelectedEquipmentCategory(categoryId)
    getCategoryFields(categoryId).then(setCategoryFields)
  }

  const handleCreateBudgetSetting = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    createBudgetSettingMutation.mutate({
      year: parseInt(formData.get('year') as string),
      budget: parseFloat(formData.get('budget') as string),
    })
  }

  const handleCreateBudgetCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    createBudgetCategoryMutation.mutate({
      name: formData.get('name') as string,
      description: formData.get('description') as string || undefined,
    })
  }

  const handleUpdateEventSetting = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingEvent) return
    const formData = new FormData(e.currentTarget)
    updateEventSettingMutation.mutate({
      id: editingEvent.id,
      data: {
        headcount: parseInt(formData.get('headcount') as string),
        per_person_budget: parseFloat(formData.get('per_person_budget') as string),
      },
    })
  }

  const handleCreateEquipmentCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    createEquipmentCategoryMutation.mutate({
      name: formData.get('name') as string,
      description: formData.get('description') as string || undefined,
    })
  }

  const handleCreateField = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedEquipmentCategory) return
    const formData = new FormData(e.currentTarget)
    const fieldName = formData.get('field_name') as string
    const fieldKey = fieldName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
    createFieldMutation.mutate({
      categoryId: selectedEquipmentCategory,
      field: {
        field_name: fieldName,
        field_key: fieldKey,
        field_type: formData.get('field_type') as string,
        is_required: formData.get('is_required') === 'on' ? 1 : 0,
      },
    })
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="budget">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="budget">운영비 설정</TabsTrigger>
          <TabsTrigger value="team-events">회식비 설정</TabsTrigger>
          <TabsTrigger value="equipment">비품 카테고리</TabsTrigger>
        </TabsList>

        {/* 운영비 설정 */}
        <TabsContent value="budget" className="space-y-6">
          {/* 연도별 예산 */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>연도별 예산</CardTitle>
                <CardDescription>회계연도별 운영비 예산을 설정합니다</CardDescription>
              </div>
              <Button onClick={() => setIsBudgetDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                예산 추가
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>회계연도</TableHead>
                    <TableHead className="text-right">예산</TableHead>
                    <TableHead className="w-32"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budgetSettings?.map((setting) => (
                    <TableRow key={setting.id}>
                      <TableCell className="font-medium">{setting.fiscal_year}년</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          defaultValue={setting.total_budget}
                          className="w-48 ml-auto text-right"
                          onBlur={(e) => {
                            const newBudget = parseFloat(e.target.value)
                            if (newBudget !== setting.total_budget) {
                              updateBudgetSettingMutation.mutate({ id: setting.id, budget: newBudget })
                            }
                          }}
                        />
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {formatCurrency(setting.total_budget)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* 지출 카테고리 */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>지출 카테고리</CardTitle>
                <CardDescription>운영비 지출 항목 분류를 관리합니다</CardDescription>
              </div>
              <Button onClick={() => setIsCategoryDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                카테고리 추가
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {budgetCategories?.map((cat) => (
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

        {/* 회식비 설정 */}
        <TabsContent value="team-events">
          <Card>
            <CardHeader>
              <CardTitle>이벤트 설정</CardTitle>
              <CardDescription>회식, 피자데이, 동호회 등의 인원 및 인당 예산을 설정합니다</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>이벤트</TableHead>
                    <TableHead className="text-center">인원</TableHead>
                    <TableHead className="text-right">인당 예산</TableHead>
                    <TableHead className="text-right">월 예산</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamEventSettings?.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.event_name}</TableCell>
                      <TableCell className="text-center">{event.headcount}명</TableCell>
                      <TableCell className="text-right">{formatCurrency(event.per_person_budget)}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(event.headcount * event.per_person_budget)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditingEvent(event)
                            setIsEventDialogOpen(true)
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 비품 카테고리 설정 */}
        <TabsContent value="equipment">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>비품 카테고리</CardTitle>
                  <CardDescription>비품 종류를 관리합니다</CardDescription>
                </div>
                <Button size="sm" onClick={() => setIsEquipmentCategoryDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  추가
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {equipmentCategories?.map((cat) => (
                    <div
                      key={cat.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedEquipmentCategory === cat.id
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => handleSelectEquipmentCategory(cat.id)}
                    >
                      <p className="font-medium">{cat.name}</p>
                      {cat.description && (
                        <p className="text-sm text-muted-foreground">{cat.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>
                    {selectedEquipmentCategory
                      ? `${equipmentCategories?.find((c) => c.id === selectedEquipmentCategory)?.name} 필드`
                      : '카테고리를 선택하세요'}
                  </CardTitle>
                  <CardDescription>카테고리별 입력 필드를 관리합니다</CardDescription>
                </div>
                {selectedEquipmentCategory && (
                  <Button size="sm" onClick={() => setIsFieldDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    필드 추가
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {selectedEquipmentCategory ? (
                  <div className="space-y-2">
                    {categoryFields.map((field) => (
                      <div
                        key={field.id}
                        className="p-3 border rounded-lg flex items-center justify-between"
                      >
                        <div>
                          <span className="font-medium">{field.field_name}</span>
                          <span className="text-xs text-muted-foreground ml-2">
                            ({field.field_type})
                            {field.is_required ? ' *필수' : ''}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (confirm('이 필드를 삭제하시겠습니까?')) {
                              deleteFieldMutation.mutate(field.id)
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {categoryFields.length === 0 && (
                      <p className="text-center text-muted-foreground py-4">
                        등록된 커스텀 필드가 없습니다
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    왼쪽에서 카테고리를 선택하면 필드를 관리할 수 있습니다
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* 예산 추가 다이얼로그 */}
      <Dialog open={isBudgetDialogOpen} onOpenChange={setIsBudgetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>예산 추가</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateBudgetSetting}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="year">회계연도</Label>
                <Input
                  id="year"
                  name="year"
                  type="number"
                  defaultValue={currentYear + 1}
                  required
                />
              </div>
              <div>
                <Label htmlFor="budget">예산</Label>
                <Input
                  id="budget"
                  name="budget"
                  type="number"
                  defaultValue={10000000}
                  required
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsBudgetDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">추가</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 지출 카테고리 추가 다이얼로그 */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>지출 카테고리 추가</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateBudgetCategory}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="cat_name">카테고리명</Label>
                <Input id="cat_name" name="name" required />
              </div>
              <div>
                <Label htmlFor="cat_description">설명</Label>
                <Input id="cat_description" name="description" />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsCategoryDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">추가</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 회식비 설정 수정 다이얼로그 */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingEvent?.event_name} 설정</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateEventSetting}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="headcount">인원 수</Label>
                <Input
                  id="headcount"
                  name="headcount"
                  type="number"
                  defaultValue={editingEvent?.headcount}
                  required
                />
              </div>
              <div>
                <Label htmlFor="per_person_budget">인당 예산</Label>
                <Input
                  id="per_person_budget"
                  name="per_person_budget"
                  type="number"
                  defaultValue={editingEvent?.per_person_budget}
                  required
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsEventDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">저장</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 비품 카테고리 추가 다이얼로그 */}
      <Dialog open={isEquipmentCategoryDialogOpen} onOpenChange={setIsEquipmentCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>비품 카테고리 추가</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateEquipmentCategory}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="equip_cat_name">카테고리명</Label>
                <Input id="equip_cat_name" name="name" required />
              </div>
              <div>
                <Label htmlFor="equip_cat_description">설명</Label>
                <Input id="equip_cat_description" name="description" />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsEquipmentCategoryDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">추가</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 커스텀 필드 추가 다이얼로그 */}
      <Dialog open={isFieldDialogOpen} onOpenChange={setIsFieldDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>커스텀 필드 추가</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateField}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="field_name">필드명</Label>
                <Input id="field_name" name="field_name" required />
              </div>
              <div>
                <Label htmlFor="field_type">타입</Label>
                <Select name="field_type" defaultValue="text">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">텍스트</SelectItem>
                    <SelectItem value="number">숫자</SelectItem>
                    <SelectItem value="date">날짜</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_required" name="is_required" />
                <Label htmlFor="is_required">필수 입력</Label>
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsFieldDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">추가</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
