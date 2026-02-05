import { Router } from 'express';
import { db } from '../db/connection';

export const orderRouter = Router();

orderRouter.get('/', async (req, res) => {
  const orders = await db.query('SELECT * FROM orders');
  res.json(orders.rows);
});

orderRouter.get('/:id', async (req, res) => {
  const { id } = req.params;
  const order = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
  if (order.rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order.rows[0]);
});

orderRouter.post('/', async (req, res) => {
  const { userId, productId, quantity } = req.body;

  // Check stock
  const product = await db.query('SELECT stock FROM products WHERE id = $1', [productId]);
  if (product.rows[0].stock < quantity) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  // Create order
  const result = await db.query(
    'INSERT INTO orders (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
    [userId, productId, quantity]
  );

  // Update stock
  await db.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [quantity, productId]);

  res.status(201).json(result.rows[0]);
});
