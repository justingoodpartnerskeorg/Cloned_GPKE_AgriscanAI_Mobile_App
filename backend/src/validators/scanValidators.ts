import { z } from 'zod';

const scanStatusSchema = z.enum(['pending', 'processing', 'completed', 'failed']);
const diagnosisMethodSchema = z.enum(['image', 'symptom', 'hybrid']);

export const createScanSchema = z.object({
  farmerId: z.number().int().positive(),
  cropTypeId: z.number().int().positive(),
  imageUrl: z.string().url().optional(),
  imageMetaData: z.record(z.any()).optional(),
  geolocation: z.string().max(255).optional(),
  deviceTypeId: z.number().int().positive().optional(),
  status: scanStatusSchema.optional(),
  diagnoses: z
    .array(
      z.object({
        diseaseId: z.number().int().positive(),
        confidenceScore: z.number().min(0).max(100),
        diagnosisMethod: diagnosisMethodSchema.optional(),
      }),
    )
    .optional(),
  symptoms: z
    .array(
      z.object({
        symptomId: z.number().int().positive(),
        detectedScore: z.number().min(0).max(100).optional(),
      }),
    )
    .optional(),
});

export const createDiagnosisSchema = z.object({
  diseaseId: z.number().int().positive(),
  confidenceScore: z.number().min(0).max(100),
  diagnosisMethod: diagnosisMethodSchema.optional(),
});

export const createSymptomSchema = z.object({
  symptomId: z.number().int().positive(),
  detectedScore: z.number().min(0).max(100).optional(),
});
