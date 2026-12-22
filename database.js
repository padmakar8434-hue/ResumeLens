import pg from 'pg';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function openDatabase() {
  if (process.env.DATABASE_URL) return new pg.Pool({ connectionString: process.env.DATABASE_URL });

  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  const root = path.resolve('.folio');
  const databaseDir = path.join(root, 'data');
  const keyFile = path.join(root, 'database-key');
  await mkdir(root, { recursive: true, mode: 0o700 });
  try {
    await writeFile(keyFile, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  const password = await readFile(keyFile, 'utf8');
  const port = Number(process.env.FOLIO_DB_PORT || 55432);
  const cluster = new EmbeddedPostgres({
    databaseDir, password, port, user: 'folio', persistent: true,
    initdbFlags: ['--encoding=UTF8'], authMethod: 'scram-sha-256', postgresFlags: ['-h', '127.0.0.1']
  });
  if (!existsSync(path.join(databaseDir, 'PG_VERSION'))) await cluster.initialise();
  await cluster.start();
  const connection = {host: '127.0.0.1', user: 'folio', password, port};
  const admin = new pg.Client({...connection, database: 'postgres'});
  await admin.connect();
  try {
    const result = await admin.query("SELECT 1 FROM pg_database WHERE datname = 'folio'");
    if (!result.rowCount) await admin.query("CREATE DATABASE folio TEMPLATE template0 ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C'");
  } finally {
    await admin.end();
  }
  return new pg.Pool({...connection, database: 'folio'});
}
