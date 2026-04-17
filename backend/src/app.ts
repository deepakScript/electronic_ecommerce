import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { config } from '@/config/config.js';

import { ApiError } from '@/core/ApiError.js';
import { ZodError } from 'zod';

export const app = express();

// Security middleware
app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));

// middlewares
app.use(cookieParser());

//CORS
app.use(
  cors({
    origin: config.app.frontendUrl,
    credentials: true,
  })
);

//  Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//  Logger
app.use(morgan('dev'));

//  Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Electronic E-commerce API' });
});

//  404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

//  Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof ApiError) {
    return ApiError.handle(err, res);
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      type: 'ValidationError',
      message: 'Validation failed',
      errors: err.issues,
    });
  }

  console.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});
