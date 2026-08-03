import { getDatabase } from '../database/connection.js';
import type {
  EquipmentCategory,
  EquipmentCategoryField,
  EquipmentItem,
  EquipmentItemWithFields
} from '../types/index.js';

// 카테고리
export function getCategories(): EquipmentCategory[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM equipment_categories WHERE is_active = 1 ORDER BY name'
  ).all() as EquipmentCategory[];
}

export function getCategoryById(id: number): (EquipmentCategory & { fields: EquipmentCategoryField[] }) | undefined {
  const db = getDatabase();
  const category = db.prepare(
    'SELECT * FROM equipment_categories WHERE id = ?'
  ).get(id) as EquipmentCategory | undefined;

  if (!category) return undefined;

  const fields = getCategoryFields(id);
  return { ...category, fields };
}

export function createCategory(name: string, description?: string): number {
  const db = getDatabase();
  const result = db.prepare(
    'INSERT INTO equipment_categories (name, description) VALUES (?, ?)'
  ).run(name, description || null);
  return result.lastInsertRowid as number;
}

export function updateCategory(id: number, data: { name?: string; description?: string }): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description);
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now', 'localtime')");
    values.push(id);
    db.prepare(`UPDATE equipment_categories SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteCategory(id: number): void {
  const db = getDatabase();
  db.prepare('UPDATE equipment_categories SET is_active = 0 WHERE id = ?').run(id);
}

// 카테고리 필드
export function getCategoryFields(categoryId: number): EquipmentCategoryField[] {
  const db = getDatabase();
  return db.prepare(
    'SELECT * FROM equipment_category_fields WHERE category_id = ? ORDER BY display_order'
  ).all(categoryId) as EquipmentCategoryField[];
}

interface CreateFieldData {
  field_name: string;
  field_key: string;
  field_type: string;
  field_options?: string;
  is_required?: number;
  display_order?: number;
}

export function createField(categoryId: number, data: CreateFieldData): number {
  const db = getDatabase();
  const result = db.prepare(`
    INSERT INTO equipment_category_fields
    (category_id, field_name, field_key, field_type, field_options, is_required, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    categoryId,
    data.field_name,
    data.field_key,
    data.field_type,
    data.field_options || null,
    data.is_required || 0,
    data.display_order || 0
  );
  return result.lastInsertRowid as number;
}

export function updateField(fieldId: number, data: Partial<CreateFieldData>): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.field_name !== undefined) {
    fields.push('field_name = ?');
    values.push(data.field_name);
  }
  if (data.field_type !== undefined) {
    fields.push('field_type = ?');
    values.push(data.field_type);
  }
  if (data.field_options !== undefined) {
    fields.push('field_options = ?');
    values.push(data.field_options);
  }
  if (data.is_required !== undefined) {
    fields.push('is_required = ?');
    values.push(data.is_required);
  }
  if (data.display_order !== undefined) {
    fields.push('display_order = ?');
    values.push(data.display_order);
  }

  if (fields.length > 0) {
    values.push(fieldId);
    db.prepare(`UPDATE equipment_category_fields SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }
}

export function deleteField(fieldId: number): void {
  const db = getDatabase();
  db.prepare('DELETE FROM equipment_category_fields WHERE id = ?').run(fieldId);
}

// 비품
interface GetItemsFilter {
  category_id?: number;
  status?: string;
  search?: string;
}

export function getItems(filter: GetItemsFilter): EquipmentItemWithFields[] {
  const db = getDatabase();
  let query = `
    SELECT i.*, c.name as category_name
    FROM equipment_items i
    JOIN equipment_categories c ON i.category_id = c.id
    WHERE c.is_active = 1
  `;
  const params: (number | string)[] = [];

  if (filter.category_id) {
    query += ' AND i.category_id = ?';
    params.push(filter.category_id);
  }
  if (filter.status) {
    query += ' AND i.status = ?';
    params.push(filter.status);
  }
  if (filter.search) {
    query += ' AND (i.name LIKE ? OR i.asset_number LIKE ?)';
    params.push(`%${filter.search}%`, `%${filter.search}%`);
  }

  query += ' ORDER BY i.created_at DESC';
  const items = db.prepare(query).all(...params) as (EquipmentItem & { category_name: string })[];

  // 각 아이템에 커스텀 필드 값 추가
  return items.map(item => {
    const customFields = getItemCustomFields(item.id);
    return { ...item, custom_fields: customFields };
  });
}

function getItemCustomFields(itemId: number): Record<string, string | null> {
  const db = getDatabase();
  const values = db.prepare(`
    SELECT f.field_key, v.field_value
    FROM equipment_field_values v
    JOIN equipment_category_fields f ON v.field_id = f.id
    WHERE v.equipment_id = ?
  `).all(itemId) as { field_key: string; field_value: string | null }[];

  const result: Record<string, string | null> = {};
  values.forEach(v => {
    result[v.field_key] = v.field_value;
  });
  return result;
}

export function getItemById(id: number): EquipmentItemWithFields | undefined {
  const db = getDatabase();
  const item = db.prepare(`
    SELECT i.*, c.name as category_name
    FROM equipment_items i
    JOIN equipment_categories c ON i.category_id = c.id
    WHERE i.id = ?
  `).get(id) as (EquipmentItem & { category_name: string }) | undefined;

  if (!item) return undefined;

  const customFields = getItemCustomFields(id);
  return { ...item, custom_fields: customFields };
}

interface CreateItemData {
  category_id: number;
  name: string;
  asset_number?: string;
  location?: string;
  status?: string;
  purchase_date?: string;
  purchase_price?: number;
  notes?: string;
}

export function createItem(data: CreateItemData, customFields: Record<string, string>): number {
  const db = getDatabase();

  const result = db.prepare(`
    INSERT INTO equipment_items
    (category_id, name, asset_number, location, status, purchase_date, purchase_price, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.category_id,
    data.name,
    data.asset_number || null,
    data.location || null,
    data.status || 'active',
    data.purchase_date || null,
    data.purchase_price || null,
    data.notes || null
  );

  const itemId = result.lastInsertRowid as number;

  // 커스텀 필드 값 저장
  if (Object.keys(customFields).length > 0) {
    saveCustomFieldValues(itemId, data.category_id, customFields);
  }

  return itemId;
}

function saveCustomFieldValues(
  itemId: number,
  categoryId: number,
  customFields: Record<string, string>
): void {
  const db = getDatabase();

  // 카테고리의 필드 정보 조회
  const fields = db.prepare(
    'SELECT id, field_key FROM equipment_category_fields WHERE category_id = ?'
  ).all(categoryId) as { id: number; field_key: string }[];

  const fieldKeyToId = new Map(fields.map(f => [f.field_key, f.id]));

  const insertStmt = db.prepare(`
    INSERT OR REPLACE INTO equipment_field_values (equipment_id, field_id, field_value)
    VALUES (?, ?, ?)
  `);

  for (const [key, value] of Object.entries(customFields)) {
    const fieldId = fieldKeyToId.get(key);
    if (fieldId) {
      insertStmt.run(itemId, fieldId, value);
    }
  }
}

export function updateItem(
  id: number,
  data: Partial<CreateItemData>,
  customFields: Record<string, string>
): void {
  const db = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.asset_number !== undefined) {
    fields.push('asset_number = ?');
    values.push(data.asset_number);
  }
  if (data.location !== undefined) {
    fields.push('location = ?');
    values.push(data.location);
  }
  if (data.status !== undefined) {
    fields.push('status = ?');
    values.push(data.status);
  }
  if (data.purchase_date !== undefined) {
    fields.push('purchase_date = ?');
    values.push(data.purchase_date);
  }
  if (data.purchase_price !== undefined) {
    fields.push('purchase_price = ?');
    values.push(data.purchase_price);
  }
  if (data.notes !== undefined) {
    fields.push('notes = ?');
    values.push(data.notes);
  }

  if (fields.length > 0) {
    fields.push("updated_at = datetime('now', 'localtime')");
    values.push(id);
    db.prepare(`UPDATE equipment_items SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  }

  // 커스텀 필드 업데이트
  if (Object.keys(customFields).length > 0) {
    const item = db.prepare('SELECT category_id FROM equipment_items WHERE id = ?').get(id) as { category_id: number };
    if (item) {
      saveCustomFieldValues(id, item.category_id, customFields);
    }
  }
}

export function deleteItem(id: number): void {
  const db = getDatabase();
  db.prepare('DELETE FROM equipment_items WHERE id = ?').run(id);
}

// 통계
export function getStats() {
  const db = getDatabase();

  const totalItems = db.prepare(
    'SELECT COUNT(*) as count FROM equipment_items'
  ).get() as { count: number };

  const byCategory = db.prepare(`
    SELECT c.name, COUNT(i.id) as count
    FROM equipment_categories c
    LEFT JOIN equipment_items i ON c.id = i.category_id
    WHERE c.is_active = 1
    GROUP BY c.id
    ORDER BY count DESC
  `).all() as { name: string; count: number }[];

  const byStatus = db.prepare(`
    SELECT status, COUNT(*) as count
    FROM equipment_items
    GROUP BY status
  `).all() as { status: string; count: number }[];

  const totalValue = db.prepare(`
    SELECT COALESCE(SUM(purchase_price), 0) as total
    FROM equipment_items
    WHERE purchase_price IS NOT NULL
  `).get() as { total: number };

  return {
    total_items: totalItems.count,
    by_category: byCategory,
    by_status: byStatus,
    total_value: totalValue.total
  };
}
