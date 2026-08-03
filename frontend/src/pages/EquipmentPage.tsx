import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  getEquipmentCategories,
  getEquipmentItems,
  getCategoryFields,
  createEquipmentItem,
  updateEquipmentItem,
  deleteEquipmentItem,
  createEquipmentCategory,
  createCategoryField,
  deleteCategoryField,
} from '@/api/equipment.api'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Plus, Pencil, Trash2, Package, Settings } from 'lucide-react'
import type { EquipmentItem, EquipmentCategory, EquipmentCategoryField } from '@/types'

const statusLabels: Record<string, string> = {
  active: '사용중',
  maintenance: '수리중',
  disposed: '폐기',
}

export default function EquipmentPage() {
  const queryClient = useQueryClient()
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<EquipmentItem | null>(null)
  const [categoryFields, setCategoryFields] = useState<EquipmentCategoryField[]>([])

  const { data: categories } = useQuery({
    queryKey: ['equipment-categories'],
    queryFn: getEquipmentCategories,
  })

  const { data: items } = useQuery({
    queryKey: ['equipment-items', selectedCategoryId],
    queryFn: () => getEquipmentItems(selectedCategoryId ? { category_id: selectedCategoryId } : {}),
  })

  useEffect(() => {
    if (selectedCategoryId) {
      getCategoryFields(selectedCategoryId).then(setCategoryFields)
    } else {
      setCategoryFields([])
    }
  }, [selectedCategoryId])

  const createItemMutation = useMutation({
    mutationFn: createEquipmentItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-items'] })
      setIsItemDialogOpen(false)
      setEditingItem(null)
    },
  })

  const updateItemMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof updateEquipmentItem>[1] }) =>
      updateEquipmentItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-items'] })
      setIsItemDialogOpen(false)
      setEditingItem(null)
    },
  })

  const deleteItemMutation = useMutation({
    mutationFn: deleteEquipmentItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-items'] })
    },
  })

  const createCategoryMutation = useMutation({
    mutationFn: ({ name, description }: { name: string; description?: string }) =>
      createEquipmentCategory(name, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-categories'] })
      setIsCategoryDialogOpen(false)
    },
  })

  const createFieldMutation = useMutation({
    mutationFn: ({ categoryId, field }: { categoryId: number; field: Parameters<typeof createCategoryField>[1] }) =>
      createCategoryField(categoryId, field),
    onSuccess: () => {
      if (selectedCategoryId) {
        getCategoryFields(selectedCategoryId).then(setCategoryFields)
      }
      setIsFieldDialogOpen(false)
    },
  })

  const deleteFieldMutation = useMutation({
    mutationFn: deleteCategoryField,
    onSuccess: () => {
      if (selectedCategoryId) {
        getCategoryFields(selectedCategoryId).then(setCategoryFields)
      }
    },
  })

  const handleSubmitItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const customFields: Record<string, string> = {}
    categoryFields.forEach(field => {
      const value = formData.get(`custom_${field.field_key}`) as string
      if (value) {
        customFields[field.field_key] = value
      }
    })

    const data = {
      category_id: parseInt(formData.get('category_id') as string),
      name: formData.get('name') as string,
      asset_number: formData.get('asset_number') as string || undefined,
      location: formData.get('location') as string || undefined,
      status: formData.get('status') as string || 'active',
      purchase_date: formData.get('purchase_date') as string || undefined,
      purchase_price: formData.get('purchase_price') ? parseFloat(formData.get('purchase_price') as string) : undefined,
      notes: formData.get('notes') as string || undefined,
      custom_fields: customFields,
    }

    if (editingItem) {
      updateItemMutation.mutate({ id: editingItem.id, data })
    } else {
      createItemMutation.mutate(data)
    }
  }

  const handleEditItem = (item: EquipmentItem) => {
    setEditingItem(item)
    setSelectedCategoryId(item.category_id)
    getCategoryFields(item.category_id).then(setCategoryFields)
    setIsItemDialogOpen(true)
  }

  const handleDeleteItem = (id: number) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      deleteItemMutation.mutate(id)
    }
  }

  const handleCreateCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    createCategoryMutation.mutate({
      name: formData.get('name') as string,
      description: formData.get('description') as string || undefined,
    })
  }

  const handleCreateField = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedCategoryId) return

    const formData = new FormData(e.currentTarget)
    const fieldName = formData.get('field_name') as string
    const fieldKey = fieldName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')

    createFieldMutation.mutate({
      categoryId: selectedCategoryId,
      field: {
        field_name: fieldName,
        field_key: fieldKey,
        field_type: formData.get('field_type') as string,
        is_required: formData.get('is_required') === 'on' ? 1 : 0,
      },
    })
  }

  const renderCustomField = (field: EquipmentCategoryField, defaultValue?: string | null) => {
    const name = `custom_${field.field_key}`

    switch (field.field_type) {
      case 'number':
        return (
          <Input
            id={name}
            name={name}
            type="number"
            defaultValue={defaultValue || ''}
          />
        )
      case 'date':
        return (
          <Input
            id={name}
            name={name}
            type="date"
            defaultValue={defaultValue || ''}
          />
        )
      case 'select':
        const options = field.field_options ? JSON.parse(field.field_options) : []
        return (
          <Select name={name} defaultValue={defaultValue || ''}>
            <SelectTrigger>
              <SelectValue placeholder="선택" />
            </SelectTrigger>
            <SelectContent>
              {options.map((opt: string) => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      default:
        return (
          <Input
            id={name}
            name={name}
            defaultValue={defaultValue || ''}
          />
        )
    }
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">비품 목록</TabsTrigger>
          <TabsTrigger value="categories">카테고리 관리</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>비품 목록</CardTitle>
              <div className="flex gap-4">
                <Select
                  value={selectedCategoryId?.toString() || 'all'}
                  onValueChange={(v) => setSelectedCategoryId(v === 'all' ? null : parseInt(v))}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="카테고리" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체</SelectItem>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={() => { setEditingItem(null); setIsItemDialogOpen(true) }}>
                  <Plus className="w-4 h-4 mr-2" />
                  비품 등록
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>이름</TableHead>
                    <TableHead>카테고리</TableHead>
                    <TableHead>자산번호</TableHead>
                    <TableHead>위치</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead className="text-right">구매가</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.category_name}</TableCell>
                      <TableCell>{item.asset_number || '-'}</TableCell>
                      <TableCell>{item.location || '-'}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          item.status === 'active' ? 'bg-green-100 text-green-700' :
                          item.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {statusLabels[item.status] || item.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {item.purchase_price ? formatCurrency(item.purchase_price) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditItem(item)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!items || items.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        등록된 비품이 없습니다.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>카테고리</CardTitle>
                <Button size="sm" onClick={() => setIsCategoryDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  추가
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {categories?.map((cat) => (
                    <div
                      key={cat.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedCategoryId === cat.id ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedCategoryId(cat.id)}
                    >
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4" />
                        <span className="font-medium">{cat.name}</span>
                      </div>
                      {cat.description && (
                        <p className="text-sm text-muted-foreground mt-1">{cat.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                  {selectedCategoryId
                    ? `${categories?.find(c => c.id === selectedCategoryId)?.name} 필드`
                    : '카테고리를 선택하세요'}
                </CardTitle>
                {selectedCategoryId && (
                  <Button size="sm" onClick={() => setIsFieldDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    필드 추가
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {selectedCategoryId ? (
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
                        등록된 커스텀 필드가 없습니다.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    왼쪽에서 카테고리를 선택하면 필드를 관리할 수 있습니다.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* 비품 등록/수정 다이얼로그 */}
      <Dialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? '비품 수정' : '비품 등록'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitItem}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="category_id">카테고리</Label>
                <Select
                  name="category_id"
                  defaultValue={editingItem?.category_id.toString() || ''}
                  onValueChange={(v) => {
                    const catId = parseInt(v)
                    setSelectedCategoryId(catId)
                    getCategoryFields(catId).then(setCategoryFields)
                  }}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="카테고리 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="name">비품명 *</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={editingItem?.name || ''}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="asset_number">자산번호</Label>
                  <Input
                    id="asset_number"
                    name="asset_number"
                    defaultValue={editingItem?.asset_number || ''}
                  />
                </div>
                <div>
                  <Label htmlFor="location">위치</Label>
                  <Input
                    id="location"
                    name="location"
                    defaultValue={editingItem?.location || ''}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">상태</Label>
                  <Select name="status" defaultValue={editingItem?.status || 'active'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">사용중</SelectItem>
                      <SelectItem value="maintenance">수리중</SelectItem>
                      <SelectItem value="disposed">폐기</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="purchase_date">구매일</Label>
                  <Input
                    id="purchase_date"
                    name="purchase_date"
                    type="date"
                    defaultValue={editingItem?.purchase_date || ''}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="purchase_price">구매가</Label>
                <Input
                  id="purchase_price"
                  name="purchase_price"
                  type="number"
                  defaultValue={editingItem?.purchase_price || ''}
                />
              </div>
              <div>
                <Label htmlFor="notes">비고</Label>
                <Input
                  id="notes"
                  name="notes"
                  defaultValue={editingItem?.notes || ''}
                />
              </div>

              {/* 커스텀 필드 */}
              {categoryFields.length > 0 && (
                <>
                  <hr />
                  <p className="text-sm font-medium text-muted-foreground">추가 정보</p>
                  {categoryFields.map((field) => (
                    <div key={field.id}>
                      <Label htmlFor={`custom_${field.field_key}`}>
                        {field.field_name}
                        {field.is_required ? ' *' : ''}
                      </Label>
                      {renderCustomField(field, editingItem?.custom_fields?.[field.field_key])}
                    </div>
                  ))}
                </>
              )}
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsItemDialogOpen(false)}>
                취소
              </Button>
              <Button type="submit">{editingItem ? '수정' : '등록'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 카테고리 추가 다이얼로그 */}
      <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>카테고리 추가</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateCategory}>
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

      {/* 필드 추가 다이얼로그 */}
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
