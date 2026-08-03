# Team Manager - 사무실 관리 프로젝트

## 프로젝트 개요
사무실 운영을 위한 관리 시스템으로 운영비, 회식비, 비품을 관리합니다.

## 기술 스택
- Frontend: React + TypeScript + Vite + Shadcn/ui + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Database: SQLite (better-sqlite3)

## 프로젝트 구조
```
team-manager/
├── backend/         # Express API 서버
├── frontend/        # React 프론트엔드
└── package.json     # 루트 패키지 (concurrently)
```

## 실행 방법
```bash
# 의존성 설치
npm run install:all

# 개발 서버 실행 (백엔드 + 프론트엔드 동시)
npm run dev
```

## 주요 기능
1. **운영비 관리**: 예산 설정, 지출 등록/조회, 잔액 확인
2. **회식비 관리**: 월별 회식/피자데이/동호회 예산 관리
3. **비품 관리**: 카테고리별 커스텀 필드를 지원하는 비품 등록/관리

## API 서버
- Backend: http://localhost:3001
- Frontend: http://localhost:5173

## Git 커밋 규칙
- 매 수정사항마다 커밋할 것
- AI 서명(Co-Authored-By, Generated with Claude Code 등) 제거
