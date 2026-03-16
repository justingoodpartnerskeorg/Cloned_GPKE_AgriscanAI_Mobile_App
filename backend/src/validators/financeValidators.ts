import { z } from 'zod';

export const financeCodeTypeSchema = z.enum(['IncomeInput', 'ExpenseInput', 'MainCrop']);

export const createFinancialEntrySchema = z.object({
  type: z.enum(['Income', 'Expense']),
  category: z.string().trim().min(1).max(150),
  amount: z.number().positive(),
  entryDate: z.string().trim().optional(),
  notes: z.string().trim().max(255).optional(),
});

export const listCarbonActivitiesSchema = z.object({
  year: z.coerce.number().int().min(1900).max(2200).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
});

export const createCarbonActivitySchema = z.object({
  activityTypeId: z.number().int().positive(),
  value: z.number(),
  reportingYear: z.number().int().min(1900).max(2200),
  reportingMonth: z.number().int().min(1).max(12),
});
