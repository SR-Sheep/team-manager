import { Request, Response } from 'express';
import * as equipmentService from '../services/equipment.service.js';

// 카테고리
export function getCategories(req: Request, res: Response) {
  try {
    const categories = equipmentService.getCategories();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function getCategoryById(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const category = equipmentService.getCategoryById(id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createCategory(req: Request, res: Response) {
  try {
    const { name, description } = req.body;
    const id = equipmentService.createCategory(name, description);
    res.status(201).json({ id, name, description });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateCategory(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    equipmentService.updateCategory(id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function deleteCategory(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    equipmentService.deleteCategory(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 카테고리 필드
export function getCategoryFields(req: Request, res: Response) {
  try {
    const categoryId = parseInt(req.params.id);
    const fields = equipmentService.getCategoryFields(categoryId);
    res.json(fields);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createField(req: Request, res: Response) {
  try {
    const categoryId = parseInt(req.params.id);
    const { field_name, field_key, field_type, field_options, is_required, display_order } = req.body;
    const id = equipmentService.createField(categoryId, {
      field_name,
      field_key,
      field_type,
      field_options,
      is_required,
      display_order
    });
    res.status(201).json({ id });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateField(req: Request, res: Response) {
  try {
    const fieldId = parseInt(req.params.fieldId);
    equipmentService.updateField(fieldId, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function deleteField(req: Request, res: Response) {
  try {
    const fieldId = parseInt(req.params.fieldId);
    equipmentService.deleteField(fieldId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 비품
export function getItems(req: Request, res: Response) {
  try {
    const { category_id, status, search } = req.query;
    const items = equipmentService.getItems({
      category_id: category_id ? parseInt(category_id as string) : undefined,
      status: status as string | undefined,
      search: search as string | undefined
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function getItemById(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const item = equipmentService.getItemById(id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createItem(req: Request, res: Response) {
  try {
    const { custom_fields, ...basicData } = req.body;
    const id = equipmentService.createItem(basicData, custom_fields || {});
    res.status(201).json({ id });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateItem(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const { custom_fields, ...basicData } = req.body;
    equipmentService.updateItem(id, basicData, custom_fields || {});
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function deleteItem(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    equipmentService.deleteItem(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 통계
export function getStats(req: Request, res: Response) {
  try {
    const stats = equipmentService.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}
