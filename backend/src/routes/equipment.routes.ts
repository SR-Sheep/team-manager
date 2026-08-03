import { Router } from 'express';
import * as equipmentController from '../controllers/equipment.controller.js';

const router = Router();

// 카테고리
router.get('/categories', equipmentController.getCategories);
router.get('/categories/:id', equipmentController.getCategoryById);
router.post('/categories', equipmentController.createCategory);
router.put('/categories/:id', equipmentController.updateCategory);
router.delete('/categories/:id', equipmentController.deleteCategory);

// 카테고리 필드
router.get('/categories/:id/fields', equipmentController.getCategoryFields);
router.post('/categories/:id/fields', equipmentController.createField);
router.put('/fields/:fieldId', equipmentController.updateField);
router.delete('/fields/:fieldId', equipmentController.deleteField);

// 비품
router.get('/items', equipmentController.getItems);
router.get('/items/:id', equipmentController.getItemById);
router.post('/items', equipmentController.createItem);
router.put('/items/:id', equipmentController.updateItem);
router.delete('/items/:id', equipmentController.deleteItem);

// 통계
router.get('/stats', equipmentController.getStats);

export default router;
