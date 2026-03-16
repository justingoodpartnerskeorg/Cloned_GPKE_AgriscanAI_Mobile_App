import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { prisma } from '../db';
import { saveChatSessionSchema } from '../validators/chatValidators';

type ChatHistoryRow = {
  id: number;
  FarmerRegistrationId: number;
  conversation_id: string;
  topic: string | null;
  message: string;
  sender: 'Farmer' | 'Bot';
  message_type: 'Text' | 'Image' | 'Audio';
  created_at: Date | null;
  synced: number | null;
  metadata: string | null;
};

type ChatSessionResponse = {
  id: string;
  title: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    role: 'assistant' | 'user';
    text: string;
    time: string;
  }>;
};

const toTimeLabel = (value: Date | null) =>
  value
    ? value.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'Unknown';

export const chatRouter = Router();

chatRouter.get('/farmers/:farmerId/chats', async (req, res) => {
  const farmerId = Number(req.params.farmerId);
  const limitParam = req.query.limit ? Number(req.query.limit) : 20;
  const limit = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 100 ? limitParam : 20;

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, FarmerRegistrationId, conversation_id, topic, message, sender, message_type, created_at, synced, metadata
      FROM chathistory
      WHERE FarmerRegistrationId = ?
      ORDER BY created_at DESC, id DESC
      LIMIT ?
      `,
      farmerId,
      limit * 40,
    )) as ChatHistoryRow[];

    const sessionsByConversation = new Map<string, ChatSessionResponse>();

    for (const row of rows.reverse()) {
      const existing = sessionsByConversation.get(row.conversation_id);

      const message = {
        id: `${row.id}`,
        role: row.sender === 'Bot' ? ('assistant' as const) : ('user' as const),
        text: row.message,
        time: toTimeLabel(row.created_at),
      };

      if (!existing) {
        sessionsByConversation.set(row.conversation_id, {
          id: row.conversation_id,
          title: row.topic?.trim() || 'New Chat',
          updatedAt: row.created_at ? row.created_at.toLocaleDateString('en-US') : 'Unknown',
          messages: [message],
        });
      } else {
        existing.messages.push(message);
        existing.updatedAt = row.created_at ? row.created_at.toLocaleDateString('en-US') : existing.updatedAt;

        if ((!existing.title || existing.title === 'New Chat') && row.topic?.trim()) {
          existing.title = row.topic.trim();
        }
      }
    }

    const sessions = Array.from(sessionsByConversation.values())
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, limit);

    return res.json({ sessions });
  } catch (error) {
    console.error('Fetch chats error', error);
    return res.status(500).json({ error: 'Unable to fetch chat history' });
  }
});

chatRouter.post('/farmers/:farmerId/chats', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsed = saveChatSessionSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;
  const conversationId = payload.conversationId ?? randomUUID();
  const firstUserMessage = payload.messages.find((message) => message.role === 'user');
  const topic = payload.topic?.trim() || firstUserMessage?.text.slice(0, 150) || 'New Chat';

  try {
    for (const message of payload.messages) {
      await prisma.$executeRawUnsafe(
        `
        INSERT INTO chathistory
        (FarmerRegistrationId, conversation_id, topic, message, sender, message_type, created_at, synced, metadata)
        VALUES (?, ?, ?, ?, ?, 'Text', NOW(), 0, ?)
        `,
        farmerId,
        conversationId,
        topic,
        message.text,
        message.role === 'assistant' ? 'Bot' : 'Farmer',
        JSON.stringify({ time: message.time ?? null }),
      );
    }

    return res.status(201).json({
      message: 'Chat session saved',
      conversationId,
      count: payload.messages.length,
    });
  } catch (error) {
    console.error('Save chat error', error);
    return res.status(500).json({ error: 'Unable to save chat session' });
  }
});
