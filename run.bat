@echo off
echo ========================================
echo   Team Manager - 사무실 관리 시스템
echo ========================================
echo.
echo 의존성 설치 중...
call npm run install:all

echo.
echo 서버 시작 중...
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:3001
echo.
npm run dev
