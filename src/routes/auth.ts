import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/connection';
import { logger } from '../utils/logger';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'dev-refresh-secret';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;

  logger.info('Login attempt', { email });

  const result = await db.query(
    'SELECT id, password_hash FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    logger.warn('Login failed - user not found', { email });
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const user = result.rows[0];

  // TODO: Use bcrypt for real password comparison
  if (password !== user.password_hash) {
    logger.warn('Login failed - invalid password', { email });
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });

  logger.info('Login successful', { userId: user.id });

  res.json({ token, refreshToken });
});

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  logger.info('Registration attempt', { email });

  // Check if user exists
  const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    logger.warn('Registration failed - email exists', { email });
    return res.status(400).json({ error: 'Email already registered' });
  }

  // TODO: Hash password with bcrypt
  const result = await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, password]
  );

  const token = jwt.sign({ userId: result.rows[0].id }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId: result.rows[0].id }, REFRESH_SECRET, { expiresIn: '7d' });

  logger.info('Registration successful', { userId: result.rows[0].id });

  res.status(201).json({ user: result.rows[0], token, refreshToken });
});

authRouter.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET) as { userId: number };

    const token = jwt.sign({ userId: decoded.userId }, JWT_SECRET, { expiresIn: '15m' });
    const newRefreshToken = jwt.sign({ userId: decoded.userId }, REFRESH_SECRET, { expiresIn: '7d' });

    logger.info('Token refreshed', { userId: decoded.userId });

    res.json({ token, refreshToken: newRefreshToken });
  } catch {
    logger.warn('Token refresh failed - invalid token');
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

authRouter.get('/me', authMiddleware, async (req: AuthRequest, res) => {
  const user = await db.query(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [req.userId]
  );

  if (user.rows.length === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user.rows[0]);
});

authRouter.post('/logout', authMiddleware, async (req: AuthRequest, res) => {
  // In a real app, you'd invalidate the refresh token in the database
  logger.info('User logged out', { userId: req.userId });
  res.json({ success: true });
});
