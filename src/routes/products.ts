import { Router } from 'express';
import { query } from '../db/query-builder';
import { db } from '../db/connection';
import { Product } from '../types';

export const productRouter = Router();

productRouter.get('/', async (req, res) => {
  const { minPrice, maxPrice, inStock } = req.query;

  let q = query<Product>('products').select('*');

  // BUG FIX: Handle price filtering properly
  if (minPrice) {
    q = q.where('price >=', parseFloat(minPrice as string));
  }
  if (maxPrice) {
    q = q.where('price <=', parseFloat(maxPrice as string));
  }
  if (inStock === 'true') {
    q = q.where('stock >', 0);
  }

  const products = await q.orderBy('name', 'ASC').execute();
  res.json(products);
});

productRouter.get('/:id', async (req, res) => {
  const { id } = req.params;
  const product = await query<Product>('products')
    .where('id', id)
    .first();

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

productRouter.post('/', async (req, res) => {
  const { name, price, stock, description, category } = req.body;

  // Validation
  if (!name || typeof price !== 'number' || price < 0) {
    return res.status(400).json({ error: 'Invalid product data' });
  }

  const result = await db.query(
    `INSERT INTO products (name, price, stock, description, category)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [name, price, stock || 0, description || '', category || 'uncategorized']
  );
  res.status(201).json(result.rows[0]);
});

productRouter.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, description, category } = req.body;

  const updates: string[] = [];
  const values: unknown[] = [];
  let paramCount = 0;

  if (name !== undefined) {
    paramCount++;
    updates.push(`name = $${paramCount}`);
    values.push(name);
  }
  if (price !== undefined) {
    paramCount++;
    updates.push(`price = $${paramCount}`);
    values.push(price);
  }
  if (stock !== undefined) {
    paramCount++;
    updates.push(`stock = $${paramCount}`);
    values.push(stock);
  }
  if (description !== undefined) {
    paramCount++;
    updates.push(`description = $${paramCount}`);
    values.push(description);
  }
  if (category !== undefined) {
    paramCount++;
    updates.push(`category = $${paramCount}`);
    values.push(category);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  paramCount++;
  values.push(id);

  const result = await db.query(
    `UPDATE products SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $${paramCount} RETURNING *`,
    values
  );

  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(result.rows[0]);
});
