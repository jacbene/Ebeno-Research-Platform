// backend/src/config/knexfile.ts
import type { Knex } from 'knex';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';
const usePg = process.env.USE_NEON === 'true' || isProd;
const databaseUrl = process.env.DATABASE_URL || '';
const usePgSsl =
  process.env.DATABASE_SSL === 'true' ||
  /[?&]sslmode=(require|verify-ca|verify-full)/i.test(databaseUrl);

const migrations = {
  directory: path.join(__dirname, '../db/migrations'),
  extension: 'ts',
  loadExtensions: ['.js', '.ts'],
};

const config: Knex.Config = {
  client: usePg ? 'pg' : 'sqlite3',
  connection: usePg
    ? {
        connectionString: databaseUrl,
        ssl: usePgSsl ? { rejectUnauthorized: false } : false,
      }
    : isTest
    ? { filename: ':memory:' }
    : {
        // ✅ NOUVEAU : Utilise DATABASE_URL pour SQLite aussi
        filename: process.env.DATABASE_URL || './dev.db',
      },
  useNullAsDefault: !usePg,
  migrations,
  pool: isProd ? { min: 2, max: 10 } : undefined,
};

export default config;
