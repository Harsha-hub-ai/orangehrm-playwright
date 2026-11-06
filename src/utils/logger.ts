import { ENV } from '../../config/environment';

type Level = 'debug' | 'info' | 'warn' | 'error';
const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = ORDER[ENV.logLevel as Level] ?? ORDER.info;

function log(level: Level, message: string, ...meta: unknown[]): void {
  if (ORDER[level] < threshold) return;
  const line = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
  (level === 'error' ? console.error : console.log)(line, ...meta);
}

export const logger = {
  debug: (m: string, ...meta: unknown[]) => log('debug', m, ...meta),
  info: (m: string, ...meta: unknown[]) => log('info', m, ...meta),
  warn: (m: string, ...meta: unknown[]) => log('warn', m, ...meta),
  error: (m: string, ...meta: unknown[]) => log('error', m, ...meta),
};
