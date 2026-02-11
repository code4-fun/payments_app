import { createLogger, format, transports, Logger } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

const { combine, timestamp, printf, colorize, splat } = format;

const isTestEnv = process.env.NODE_ENV === 'test';

// file format (with icons)
const logFormat = printf(
  ({ level, message, timestamp, stack, ...metadata }) => {
    const levelIcons: Record<string, string> = {
      error: '❌',
      warn: '⚠️',
      info: 'ℹ️',
      debug: '🛠️',
      verbose: '🧾',
      silly: '🤪',
    };

    const icon = levelIcons[level] || '📝';

    let msg = `[${timestamp}] [${icon} ${level.toUpperCase()}]: ${message}`;

    if (metadata && Object.keys(metadata).length > 0) {
      msg += `\n${JSON.stringify(metadata, null, 2)}`;
    }

    if (stack) {
      msg += `\nStack Trace:\n${String(stack).replace(/\n/g, '\n  ')}`;
    }

    return msg;
  }
);

// console format (color)
const consoleFormat = printf(
  ({ level, message, timestamp, stack, ...metadata }) => {
    let msg = `[${timestamp}] [${level}]: ${message}`;

    if (metadata && Object.keys(metadata).length > 0) {
      msg += `\n${JSON.stringify(metadata, null, 2)}`;
    }

    if (stack) {
      msg += `\nStack Trace:\n${String(stack).replace(/\n/g, '\n  ')}`;
    }

    return msg;
  }
);

const loggerTransports: any[] = [];

loggerTransports.push(
  new transports.Console({
    level: 'info',
    silent: isTestEnv,
    format: combine(
      colorize({
        colors: {
          info: 'bold green',
          error: 'bold red',
          warn: 'bold yellow',
        },
      }),
      timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      splat(),
      consoleFormat
    ),
  })
);

//file transports - только не в test env.
if (!isTestEnv) {
  loggerTransports.push(
    new DailyRotateFile({
      level: 'error',
      dirname: 'storage/logs',
      filename: 'error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
      ),
    })
  );

  loggerTransports.push(
    new DailyRotateFile({
      level: 'info',
      dirname: 'storage/logs',
      filename: 'info-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
      ),
    })
  );
}

export const logger: Logger = createLogger({
  level: 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    splat(),
    logFormat
  ),
  transports: loggerTransports,
});
