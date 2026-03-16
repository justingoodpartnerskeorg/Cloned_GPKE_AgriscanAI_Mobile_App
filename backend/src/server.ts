import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { authRouter } from './routes/authRoutes';
import { chatRouter } from './routes/chatRoutes';
import { financeRouter } from './routes/financeRoutes';
import { profileRouter } from './routes/profileRoutes';
import { scanRouter } from './routes/scanRoutes';
import { yieldRouter } from './routes/yieldRoutes';

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', module: 'scan' });
});

app.use('/api', authRouter);
app.use('/api', chatRouter);
app.use('/api', financeRouter);
app.use('/api', profileRouter);
app.use('/api', scanRouter);
app.use('/api', yieldRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof Error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(500).json({ error: 'Unexpected server error' });
});

app.listen(port, () => {
  console.log(`Scan API running on http://localhost:${port}`);
});
