import { Router } from 'express';
import * as budgetController from '../controllers/budget.controller.js';

const router = Router();

// 예산 설정
router.get('/settings', budgetController.getSettings);
router.get('/settings/:year', budgetController.getSettingByYear);
router.post('/settings', budgetController.createSetting);
router.put('/settings/:id', budgetController.updateSetting);

// 지출 내역
router.get('/expenses', budgetController.getExpenses);
router.get('/expenses/:id', budgetController.getExpenseById);
router.post('/expenses', budgetController.createExpense);
router.put('/expenses/:id', budgetController.updateExpense);
router.delete('/expenses/:id', budgetController.deleteExpense);

// 카테고리
router.get('/categories', budgetController.getCategories);
router.post('/categories', budgetController.createCategory);
router.put('/categories/:id', budgetController.updateCategory);
router.delete('/categories/:id', budgetController.deleteCategory);

// 요약
router.get('/summary', budgetController.getSummary);
router.get('/summary/:year', budgetController.getSummaryByYear);

export default router;
