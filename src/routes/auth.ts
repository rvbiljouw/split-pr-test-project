import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/connection';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const result = await db.query(
    'SELECT id, password_hash FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const user = result.rows[0];

  // TODO: Use bcrypt for real password comparison
  if (password !== user.password_hash) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

  res.json({ token });
});

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  // Check if user exists
  const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  // TODO: Hash password with bcrypt
  const result = await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, password]
  );

  const token = jwt.sign({ userId: result.rows[0].id }, JWT_SECRET, { expiresIn: '24h' });

  res.status(201).json({ user: result.rows[0], token });
});
