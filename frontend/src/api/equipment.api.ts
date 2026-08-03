import api from './client'
import type { EquipmentCategory, EquipmentCategoryField, EquipmentItem, EquipmentStats } from '@/types'

// 카테고리
export async function getEquipmentCategories(): Promise<EquipmentCategory[]> {
  const { data } = await api.get('/equipment/categories')
  return data
}

export async function getEquipmentCategoryById(id: number): Promise<EquipmentCategory & { fields: EquipmentCategoryField[] }> {
  const { data } = await api.get(`/equipment/categories/${id}`)
  return data
}

export async function createEquipmentCategory(name: string, description?: string): Promise<{ id: number }> {
  const { data } = await api.post('/equipment/categories', { name, description })
  return data
}

export async function updateEquipmentCategory(id: number, data: { name?: string; description?: string }): Promise<void> {
  await api.put(`/equipment/categories/${id}`, data)
}

export async function deleteEquipmentCategory(id: number): Promise<void> {
  await api.delete(`/equipment/categories/${id}`)
}

// 카테고리 필드
export async function getCategoryFields(categoryId: number): Promise<EquipmentCategoryField[]> {
  const { data } = await api.get(`/equipment/categories/${categoryId}/fields`)
  return data
}

export async function createCategoryField(categoryId: number, field: {
  field_name: string
  field_key: string
  field_type: string
  field_options?: string
  is_required?: number
  display_order?: number
}): Promise<{ id: number }> {
  const { data } = await api.post(`/equipment/categories/${categoryId}/fields`, field)
  return data
}

export async function updateCategoryField(fieldId: number, field: {
  field_name?: string
  field_type?: string
  field_options?: string
  is_required?: number
  display_order?: number
}): Promise<void> {
  await api.put(`/equipment/fields/${fieldId}`, field)
}

export async function deleteCategoryField(fieldId: number): Promise<void> {
  await api.delete(`/equipment/fields/${fieldId}`)
}

// 비품
export async function getEquipmentItems(filter?: {
  category_id?: number
  status?: string
  search?: string
}): Promise<EquipmentItem[]> {
  const params = new URLSearchParams()
  if (filter?.category_id) params.append('category_id', filter.category_id.toString())
  if (filter?.status) params.append('status', filter.status)
  if (filter?.search) params.append('search', filter.search)
  const { data } = await api.get(`/equipment/items?${params}`)
  return data
}

export async function getEquipmentItemById(id: number): Promise<EquipmentItem> {
  const { data } = await api.get(`/equipment/items/${id}`)
  return data
}

export async function createEquipmentItem(item: {
  category_id: number
  name: string
  asset_number?: string
  location?: string
  status?: string
  purchase_date?: string
  purchase_price?: number
  notes?: string
  custom_fields?: Record<string, string>
}): Promise<{ id: number }> {
  const { data } = await api.post('/equipment/items', item)
  return data
}

export async function updateEquipmentItem(id: number, item: {
  name?: string
  asset_number?: string
  location?: string
  status?: string
  purchase_date?: string
  purchase_price?: number
  notes?: string
  custom_fields?: Record<string, string>
}): Promise<void> {
  await api.put(`/equipment/items/${id}`, item)
}

export async function deleteEquipmentItem(id: number): Promise<void> {
  await api.delete(`/equipment/items/${id}`)
}

// 통계
export async function getEquipmentStats(): Promise<EquipmentStats> {
  const { data } = await api.get('/equipment/stats')
  return data
}
