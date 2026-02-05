import { Router } from 'express';
import { db } from '../db/connection';

export const productRouter = Router();

productRouter.get('/', async (req, res) => {
  const products = await db.query('SELECT * FROM products');
  res.json(products.rows);
});

productRouter.get('/:id', async (req, res) => {
  const { id } = req.params;
  const product = await db.query('SELECT * FROM products WHERE id = $1', [id]);
  if (product.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product.rows[0]);
});

productRouter.post('/', async (req, res) => {
  const { name, price, stock } = req.body;
  const result = await db.query(
    'INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *',
    [name, price, stock]
  );
  res.status(201).json(result.rows[0]);
});
