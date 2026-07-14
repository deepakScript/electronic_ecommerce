import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from '@/config/config.js';
import { globalErrorHandler } from '@/utils/errorHandler.js';
import router from '@/routes/index.js';
import { healthHandler } from './utils/serverHealth.js';
import statusMonitor from 'express-status-monitor'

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

// Rate Limiting fixed windows - 100 requests per 15 minutes per IP
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
  })
);

//status monitor
app.use(statusMonitor({
  title: 'E-commerce API Status',
  path: '/status',
}));


//  Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//  Logger
app.use(morgan('dev'));

//  Routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Electronic E-commerce API' });
});

app.get('/health', healthHandler);
//  Routes
app.use('/api/v1/', router);

//  404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

//  Global error handler
app.use(globalErrorHandler);
