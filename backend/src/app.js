import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import routes from './routes/index.js';
import { pingDatabase } from './config/db.js';
import { notFound, errorHandler } from './middleware/errors.js';

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: resolve(backendRoot, '.env') });

const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','), credentials: true }));
app.use(express.json({ limit: '1mb' }));
const uploadDir = process.env.VERCEL === '1' ? '/tmp/commercepulse-uploads' : path.resolve(backendRoot, 'uploads');
app.use('/uploads', express.static(uploadDir));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'CommercePulse API',
    message: 'API is running.',
    health: '/api/health',
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await pingDatabase();
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'CommercePulse API',
        database: 'connected',
      },
    });
  } catch (error) {
    console.error('[HEALTH CHECK] Database connection failed:', error.message);
    res.status(503).json({
      success: false,
      data: {
        status: 'degraded',
        service: 'CommercePulse API',
        database: 'disconnected',
      },
      message: 'API is running, but the database connection failed.',
    });
  }
});

app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
