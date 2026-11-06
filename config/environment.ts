import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

/**
 * Environment loader.
 * TEST_ENV selects env/.env.<TEST_ENV> (default: demo).
 * Variables already set in the shell / CI secrets take priority over the file.
 */
export const SUPPORTED_ENVS = ['demo', 'qa', 'staging'] as const;
export type EnvName = (typeof SUPPORTED_ENVS)[number];

const envName = (process.env.TEST_ENV ?? 'demo') as EnvName;
if (!SUPPORTED_ENVS.includes(envName)) {
  throw new Error(`Unsupported TEST_ENV "${envName}". Use one of: ${SUPPORTED_ENVS.join(', ')}`);
}

const envFile = path.resolve(__dirname, '..', 'env', `.env.${envName}`);
if (fs.existsSync(envFile)) {
  dotenv.config({ path: envFile, override: false });
}

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env variable "${key}" for TEST_ENV="${envName}" (file: ${envFile})`);
  }
  return value;
}

export const ENV = {
  name: envName,
  baseURL: required('BASE_URL'),
  adminUsername: required('ADMIN_USERNAME'),
  adminPassword: required('ADMIN_PASSWORD'),
  headless: (process.env.HEADLESS ?? 'true') !== 'false',
  retries: Number(process.env.RETRIES ?? (process.env.CI ? 2 : 0)),
  workers: Number(process.env.WORKERS ?? 1),
  logLevel: process.env.LOG_LEVEL ?? 'info',
} as const;
