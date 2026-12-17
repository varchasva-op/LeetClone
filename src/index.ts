import express, { type Request, type Response } from 'express';
import { connectDB } from './db/connect.js';
import authRoutes from './routes/auth.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);

async function startServer(): Promise<void> {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
