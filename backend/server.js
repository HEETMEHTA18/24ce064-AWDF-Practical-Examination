import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import apiRouter from './routes/api.js';
import { requestLogger } from './middleware/requestLogger.js';
import './listeners/notificationListener.js';

const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use('/api/v1', apiRouter);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use((error, req, res, next) => {
  if (error?.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(error.errors).map((item) => item.message) });
  }
  if (error?.code === 11000) return res.status(409).json({ success: false, message: 'Duplicate value already exists' });
  if (error?.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID or database value' });
  console.error('[SERVER] error:', error.message);
  return res.status(500).json({ success: false, message: 'Internal server error' });
});

async function start() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('[MongoDB] connected');
  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => console.log(`[Server] listening on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('[Startup] failed:', error.message);
  process.exit(1);
});

export default app;
