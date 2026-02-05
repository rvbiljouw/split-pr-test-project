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
  const client = await db.getClient();

  try {
    // BUG FIX: Use transaction to prevent race condition on stock
    await client.query('BEGIN');

    // Lock the row to prevent concurrent modifications
    const product = await client.query(
      'SELECT stock, price FROM products WHERE id = $1 FOR UPDATE',
      [productId]
    );

    if (product.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.rows[0].stock < quantity) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    // Calculate total
    const total = product.rows[0].price * quantity;

    // Create order with total
    const result = await client.query(
      'INSERT INTO orders (user_id, product_id, quantity, total) VALUES ($1, $2, $3, $4) RETURNING *',
      [userId, productId, quantity, total]
    );

    // Update stock
    await client.query(
      'UPDATE products SET stock = stock - $1 WHERE id = $2',
      [quantity, productId]
    );

    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});
