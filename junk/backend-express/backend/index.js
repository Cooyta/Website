import express from 'express';
import cors from 'cors';
import pool from './db.js'; // your PostgreSQL connection

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // allows frontend to talk to backend
app.use(express.json()); // allows sending JSON

// Test route
app.get('/api/time', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ time: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
