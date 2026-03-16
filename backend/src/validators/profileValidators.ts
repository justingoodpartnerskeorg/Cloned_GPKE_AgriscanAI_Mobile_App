import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  middleName: z.string().trim().max(100).optional().nullable(),
  surname: z.string().trim().min(1).max(100),
  phoneNumber: z.string().trim().max(20).optional().nullable(),
  sexId: z.number().int().positive().optional().nullable(),
  countyId: z.number().int().nonnegative(),
  subcountyId: z.number().int().positive(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().trim().min(1),
  newPassword: z.string().trim().min(6).max(255),
});
