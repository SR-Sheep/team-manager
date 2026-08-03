import { Request, Response } from 'express';
import * as budgetService from '../services/budget.service.js';

// 예산 설정
export function getSettings(req: Request, res: Response) {
  try {
    const settings = budgetService.getAllSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function getSettingByYear(req: Request, res: Response) {
  try {
    const year = parseInt(req.params.year);
    const setting = budgetService.getSettingByYear(year);
    if (!setting) {
      return res.status(404).json({ error: 'Budget setting not found' });
    }
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createSetting(req: Request, res: Response) {
  try {
    const { fiscal_year, total_budget } = req.body;
    const id = budgetService.createSetting(fiscal_year, total_budget);
    res.status(201).json({ id, fiscal_year, total_budget });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateSetting(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const { total_budget } = req.body;
    budgetService.updateSetting(id, total_budget);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 지출 내역
export function getExpenses(req: Request, res: Response) {
  try {
    const { year, category } = req.query;
    const expenses = budgetService.getExpenses(
      year ? parseInt(year as string) : undefined,
      category as string | undefined
    );
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function getExpenseById(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const expense = budgetService.getExpenseById(id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json(expense);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createExpense(req: Request, res: Response) {
  try {
    const { budget_setting_id, expense_date, category, description, amount } = req.body;
    const id = budgetService.createExpense({
      budget_setting_id,
      expense_date,
      category,
      description,
      amount
    });
    res.status(201).json({ id });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateExpense(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    budgetService.updateExpense(id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function deleteExpense(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    budgetService.deleteExpense(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 카테고리
export function getCategories(req: Request, res: Response) {
  try {
    const categories = budgetService.getCategories();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createCategory(req: Request, res: Response) {
  try {
    const { name, description } = req.body;
    const id = budgetService.createCategory(name, description);
    res.status(201).json({ id, name, description });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateCategory(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    budgetService.updateCategory(id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function deleteCategory(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    budgetService.deleteCategory(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 요약
export function getSummary(req: Request, res: Response) {
  try {
    const currentYear = new Date().getFullYear();
    const summary = budgetService.getSummary(currentYear);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function getSummaryByYear(req: Request, res: Response) {
  try {
    const year = parseInt(req.params.year);
    const summary = budgetService.getSummary(year);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}
