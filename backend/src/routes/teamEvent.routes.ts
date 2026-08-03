import { Router } from 'express';
import * as teamEventController from '../controllers/teamEvent.controller.js';

const router = Router();

// 이벤트 설정
router.get('/settings', teamEventController.getSettings);
router.put('/settings/:id', teamEventController.updateSetting);

// 월별 사용 내역
router.get('/monthly', teamEventController.getMonthlyExpenses);
router.get('/monthly/:year/:month', teamEventController.getMonthlyExpensesByMonth);
router.post('/expenses', teamEventController.createExpense);
router.put('/expenses/:id', teamEventController.updateExpense);
router.delete('/expenses/:id', teamEventController.deleteExpense);

// 요약
router.get('/summary/:year', teamEventController.getYearlySummary);

export default router;
