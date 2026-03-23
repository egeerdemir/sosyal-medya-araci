import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import plansRoutes from './routes/plans.js';
import stripeRoutes from './routes/stripe.js';
import userRoutes from './routes/user.js';
import statsRoutes from './routes/stats.js';
import { errorHandler } from './utils/errors.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || (process.env.NODE_ENV === 'production' ? false : 'http://localhost:3000'),
    credentials: true,
  })
);

// Webhook için raw body parser (express.json()'dan önce)
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }))
app.use(express.json());

// General rate limiter: 100 requests per 15 minutes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Çok fazla istek gönderildi. Lütfen 15 dakika sonra tekrar deneyin.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

// Strict rate limiter for AI content generation: 10 requests per minute
const generateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Çok fazla içerik üretme isteği gönderildi. Lütfen 1 dakika sonra tekrar deneyin.',
      code: 'GENERATE_RATE_LIMIT_EXCEEDED',
    },
  },
});

app.use(generalLimiter);
app.use('/api/content/generate', generateLimiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'postly-api' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/user', userRoutes);
app.use('/api/stats', statsRoutes);

// Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Postly backend ${PORT} portunda çalışıyor.`);
});

export default app;
