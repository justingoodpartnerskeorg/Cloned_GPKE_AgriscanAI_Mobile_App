import { z } from 'zod';

export const chatMessageSchema = z.object({
  role: z.enum(['assistant', 'user']),
  text: z.string().trim().min(1),
  time: z.string().trim().optional(),
});

export const saveChatSessionSchema = z.object({
  conversationId: z.string().trim().min(1).max(36).optional(),
  topic: z.string().trim().max(150).optional(),
  messages: z.array(chatMessageSchema).min(1),
});
