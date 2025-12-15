import pool from './db.js';

async function testDB() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('DB works! Current time:', res.rows[0]);
  } catch (err) {
    console.error('DB connection failed:', err);
  }
}

testDB();
