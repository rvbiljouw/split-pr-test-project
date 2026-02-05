import { Router } from 'express';
import { db } from '../db/connection';

export const userRouter = Router();

userRouter.get('/', async (req, res) => {
  const users = await db.query('SELECT * FROM users');
  res.json(users.rows);
});

userRouter.get('/:id', async (req, res) => {
  const { id } = req.params;
  const user = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  if (user.rows.length === 0) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user.rows[0]);
});

userRouter.post('/', async (req, res) => {
  const { name, email } = req.body;
  const result = await db.query(
    'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
    [name, email]
  );
  res.status(201).json(result.rows[0]);
});
