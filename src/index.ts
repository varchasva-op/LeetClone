import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { connectDB } from './db/connect.js';
import authRoutes from './routes/auth.js';
import problemRoutes from './routes/problemRoutes.js';




const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL,
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: (origin, callback) => {
      // Non-browser / same-origin tools (like Postman/curl) often have no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

const PORT = Number(process.env.PORT) || 5000;

app.use(express.json());
app.use('/api/problems', problemRoutes);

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
