// Simple script to add missing category column to tenants table
import pkg from 'pg';
const { Pool } = pkg;

async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    // Check if the column exists
    const checkResult = await pool.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'tenants' AND column_name = 'category';
    `);

    if (checkResult.rows.length === 0) {
      console.log('Category column does not exist in tenants table. Adding it...');
      
      // Add the column
      await pool.query(`
        ALTER TABLE tenants
        ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'financial';
      `);
      
      console.log('Column added successfully!');
    } else {
      console.log('Category column already exists in tenants table.');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

main().catch(console.error);