import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { config } from '@/config/config.js';
import { globalErrorHandler } from '@/utils/errorHandler.js';
import authRoutes from '@/modules/auth/auth.routes.js';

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

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Auth Routes
app.use('/api/auth', authRoutes);

//  404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

//  Global error handler
app.use(globalErrorHandler);

