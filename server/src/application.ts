import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as helmetModule from 'helmet';
import { config } from './config.js';
import { apiRouter } from './routes/api.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmetModule.default());

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (curl, health checks, server-to-server)
        const normalizedOrigin = origin?.replace(/\/+$/, '');
        if (!normalizedOrigin || config.allowedOrigins.includes(normalizedOrigin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS policy'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
    }),
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'BANKSHIELD API',
      endpoints: ['/api/health', '/api/analyze-message', '/api/analyze-url'],
    });
  });

  const analysisLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 45,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many requests',
      details: ['Rate limit exceeded. Please wait a minute before analyzing again.'],
    },
  });

  app.use('/api/analyze-message', analysisLimiter);
  app.use('/api/analyze-url', analysisLimiter);
  app.use('/api', apiRouter);

  app.use((_req, res) => {
    res.status(404).json({
      error: 'Not found',
      details: ['The requested API endpoint does not exist.'],
    });
  });

  app.use(
    (err: Error, _req: Request, res: Response, _next: NextFunction) => {
      // Never log user message bodies or secrets
      const status = err.message.includes('CORS') ? 403 : 500;
      res.status(status).json({
        error: status === 403 ? 'Forbidden' : 'Internal server error',
        details: [
          status === 403
            ? 'Origin not allowed by CORS policy.'
            : 'An unexpected error occurred while processing the request.',
        ],
      });
    },
  );

  return app;
}

