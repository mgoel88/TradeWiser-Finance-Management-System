import { execSync } from 'child_process';
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Pool } from '@neondatabase/serverless';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Generate a migration SQL file using drizzle-kit
console.log('Generating migration SQL...');
execSync('npx drizzle-kit generate:pg', { stdio: 'inherit' });

// Read the SQL from the generated migration file
const migrationsDir = join(__dirname, '..', 'drizzle');
const latestMigration = readdirSync(migrationsDir)
  .filter(file => file.endsWith('.sql'))
  .sort()
  .pop();

if (!latestMigration) {
  console.error('No migration SQL file found');
  process.exit(1);
}

const sqlPath = join(migrationsDir, latestMigration);
const sql = readFileSync(sqlPath, 'utf8');

// Execute the SQL directly using the pg client
console.log('Applying migration...');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function runMigration() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('Migration completed successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();