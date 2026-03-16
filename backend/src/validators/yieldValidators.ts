import { z } from 'zod';

export const createYieldEntrySchema = z.object({
  mainCropId: z.number().int().positive(),
  yieldQuantityInKg: z.number().positive(),
  acreagePerCrop: z.number().positive().optional(),
  entryDate: z.string().trim().optional(),
});
