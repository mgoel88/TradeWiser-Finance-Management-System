import { Pool, neonConfig } from '@neondatabase/serverless';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import ws from 'ws';

// Configure Neon for serverless
neonConfig.webSocketConstructor = ws;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sqlPath = join(__dirname, 'update-schema.sql');
const sql = readFileSync(sqlPath, 'utf8');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function executeSQL() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('Schema update completed successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Schema update failed:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

executeSQL();