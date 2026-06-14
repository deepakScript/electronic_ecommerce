import { createLogger, transports, format } from 'winston';
import path from 'path';
import { config } from '@/config/config.js';
import DailyRotateFile from 'winston-daily-rotate-file';

const logDir = config.log.dir;

// Custom format
const logFormat = format.printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});
const logLevel = config.app.env === 'development' ? 'debug' : 'warn';

const dailyRotateFile = new DailyRotateFile({
  level: logLevel,
  filename: `${logDir}/%DATE%-result.log`,
  datePattern: 'YYYY-MM-DD',
  zippedArchive: true,
  handleExceptions: true,
  maxSize: '20m',
  maxFiles: '14d',
  format: format.combine(format.errors({ stack: true }), format.timestamp(), format.json()),
});

export const logger = createLogger({
  format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),

  transports: [
    // Error logs
    new transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
    }),

    //  All logs
    new transports.File({
      filename: path.join(logDir, 'combined.log'),
    }),
    dailyRotateFile,
  ],
  exceptionHandlers: [
    new transports.File({ filename: path.join(logDir, 'exceptions.log') }),
  ],
  rejectionHandlers: [
    new transports.File({ filename: path.join(logDir, 'rejections.log') }),
  ],
});

//  Console logging (only in dev)
if (config.app.env !== 'production') {
  logger.add(
    new transports.Console({
      format: format.combine(format.colorize(), format.timestamp(), logFormat),
    })
  );
}
