import { pool } from '../config/db.js';

export async function listTerms(req, res) {
  const { rows } = await pool.query('SELECT id, name FROM terms ORDER BY sort_order');
  res.json(rows);
}
