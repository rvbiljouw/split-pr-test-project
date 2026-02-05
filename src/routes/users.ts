import { Router } from 'express';
import { query } from '../db/query-builder';
import { db } from '../db/connection';
import { User } from '../types';

export const userRouter = Router();

userRouter.get('/', async (req, res) => {
  const users = await query<User>('users')
    .select(['id', 'name', 'email', 'created_at'])
    .orderBy('created_at', 'DESC')
    .execute();
  res.json(users);
});

userRouter.get('/:id', async (req, res) => {
  const { id } = req.params;
  const user = await query<User>('users')
    .select(['id', 'name', 'email', 'created_at'])
    .where('id', id)
    .first();

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

userRouter.post('/', async (req, res) => {
  const { name, email } = req.body;
  const result = await db.query(
    'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email, created_at',
    [name, email]
  );
  res.status(201).json(result.rows[0]);
});

userRouter.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.status(204).send();
});
