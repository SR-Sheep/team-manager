import { getDatabase } from './connection.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function initializeDatabase(): void {
  // data 디렉토리 생성
  const dataDir = path.join(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const db = getDatabase();

  // 운영비 관련 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS budget_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fiscal_year INTEGER NOT NULL UNIQUE,
      total_budget REAL NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS budget_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS budget_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      budget_setting_id INTEGER NOT NULL,
      expense_date TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      amount REAL NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (budget_setting_id) REFERENCES budget_settings(id)
    );
  `);

  // 회식비 관련 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS team_event_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL UNIQUE,
      event_name TEXT NOT NULL,
      per_person_budget REAL NOT NULL,
      headcount INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS team_event_expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_setting_id INTEGER NOT NULL,
      year INTEGER NOT NULL,
      month INTEGER NOT NULL,
      actual_amount REAL NOT NULL,
      actual_headcount INTEGER,
      description TEXT,
      expense_date TEXT,
      is_completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (event_setting_id) REFERENCES team_event_settings(id),
      UNIQUE(event_setting_id, year, month)
    );
  `);

  // 비품 관련 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS equipment_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS equipment_category_fields (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      field_name TEXT NOT NULL,
      field_key TEXT NOT NULL,
      field_type TEXT NOT NULL,
      field_options TEXT,
      is_required INTEGER DEFAULT 0,
      display_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (category_id) REFERENCES equipment_categories(id) ON DELETE CASCADE,
      UNIQUE(category_id, field_key)
    );

    CREATE TABLE IF NOT EXISTS equipment_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      asset_number TEXT,
      location TEXT,
      status TEXT DEFAULT 'active',
      purchase_date TEXT,
      purchase_price REAL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (category_id) REFERENCES equipment_categories(id)
    );

    CREATE TABLE IF NOT EXISTS equipment_field_values (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      equipment_id INTEGER NOT NULL,
      field_id INTEGER NOT NULL,
      field_value TEXT,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (equipment_id) REFERENCES equipment_items(id) ON DELETE CASCADE,
      FOREIGN KEY (field_id) REFERENCES equipment_category_fields(id) ON DELETE CASCADE,
      UNIQUE(equipment_id, field_id)
    );
  `);

  // 초기 데이터 삽입
  seedInitialData(db);

  console.log('✅ Database initialized successfully');
}

function seedInitialData(db: ReturnType<typeof getDatabase>): void {
  // 기본 운영비 카테고리
  const categories = ['사무용품', '청소용품', '음료/다과', '기타'];
  const insertCategory = db.prepare(
    'INSERT OR IGNORE INTO budget_categories (name) VALUES (?)'
  );
  categories.forEach(cat => insertCategory.run(cat));

  // 기본 회식비 설정 (인원 3명)
  const eventSettings = [
    { type: 'dinner', name: '회식', budget: 30000, headcount: 3 },
    { type: 'pizza_day', name: '피자데이', budget: 20000, headcount: 3 },
    { type: 'club', name: '동호회', budget: 20000, headcount: 3 }
  ];

  const insertEvent = db.prepare(`
    INSERT OR IGNORE INTO team_event_settings (event_type, event_name, per_person_budget, headcount)
    VALUES (?, ?, ?, ?)
  `);
  eventSettings.forEach(e => insertEvent.run(e.type, e.name, e.budget, e.headcount));

  // 기본 비품 카테고리
  const equipmentCategories = [
    { name: '전자기기', description: '컴퓨터, 모니터, 프린터 등' },
    { name: '가구', description: '책상, 의자, 캐비닛 등' },
    { name: '사무용품', description: '문구류, 소모품 등' }
  ];

  const insertEquipCat = db.prepare(`
    INSERT OR IGNORE INTO equipment_categories (name, description)
    VALUES (?, ?)
  `);
  equipmentCategories.forEach(c => insertEquipCat.run(c.name, c.description));

  // 전자기기 카테고리 커스텀 필드 추가
  const electronicsCatId = db.prepare(
    "SELECT id FROM equipment_categories WHERE name = '전자기기'"
  ).get() as { id: number } | undefined;

  if (electronicsCatId) {
    const electronicsFields = [
      { name: '제조사', key: 'manufacturer', type: 'text', order: 1 },
      { name: '모델명', key: 'model', type: 'text', order: 2 },
      { name: '시리얼 번호', key: 'serial_number', type: 'text', order: 3 },
      { name: '보증 만료일', key: 'warranty_date', type: 'date', order: 4 }
    ];

    const insertField = db.prepare(`
      INSERT OR IGNORE INTO equipment_category_fields
      (category_id, field_name, field_key, field_type, display_order)
      VALUES (?, ?, ?, ?, ?)
    `);
    electronicsFields.forEach(f =>
      insertField.run(electronicsCatId.id, f.name, f.key, f.type, f.order)
    );
  }

  // 현재 연도 예산 설정 (초기값)
  const currentYear = new Date().getFullYear();
  db.prepare(`
    INSERT OR IGNORE INTO budget_settings (fiscal_year, total_budget)
    VALUES (?, ?)
  `).run(currentYear, 10000000); // 1000만원 기본 예산
}
