import { Request, Response } from 'express';
import * as teamEventService from '../services/teamEvent.service.js';

// 이벤트 설정
export function getSettings(req: Request, res: Response) {
  try {
    const settings = teamEventService.getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateSetting(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    const { per_person_budget, headcount, event_name } = req.body;
    teamEventService.updateSetting(id, { per_person_budget, headcount, event_name });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 월별 사용 내역
export function getMonthlyExpenses(req: Request, res: Response) {
  try {
    const { year, month } = req.query;
    const expenses = teamEventService.getMonthlyExpenses(
      year ? parseInt(year as string) : new Date().getFullYear(),
      month ? parseInt(month as string) : undefined
    );
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function getMonthlyExpensesByMonth(req: Request, res: Response) {
  try {
    const year = parseInt(req.params.year);
    const month = parseInt(req.params.month);
    const summary = teamEventService.getMonthSummary(year, month);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function createExpense(req: Request, res: Response) {
  try {
    const {
      event_setting_id,
      year,
      month,
      actual_amount,
      actual_headcount,
      description,
      expense_date
    } = req.body;
    const id = teamEventService.createExpense({
      event_setting_id,
      year,
      month,
      actual_amount,
      actual_headcount,
      description,
      expense_date
    });
    res.status(201).json({ id });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function updateExpense(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    teamEventService.updateExpense(id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

export function deleteExpense(req: Request, res: Response) {
  try {
    const id = parseInt(req.params.id);
    teamEventService.deleteExpense(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}

// 연간 요약
export function getYearlySummary(req: Request, res: Response) {
  try {
    const year = parseInt(req.params.year);
    const summary = teamEventService.getYearlySummary(year);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
}
