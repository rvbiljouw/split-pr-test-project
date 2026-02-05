import { Router } from 'express';
import { db } from '../db/connection';
import { processPayment, refundPayment } from '../services/payment';
import { authMiddleware, AuthRequest } from '../middleware/auth';

export const checkoutRouter = Router();

// All checkout routes require authentication
checkoutRouter.use(authMiddleware);

checkoutRouter.post('/', async (req: AuthRequest, res) => {
  const { orderId, paymentMethod } = req.body;
  const userId = req.userId;

  // Get order details
  const order = await db.query(
    'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
    [orderId, userId]
  );

  if (order.rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const orderData = order.rows[0];

  if (orderData.status === 'paid') {
    return res.status(400).json({ error: 'Order already paid' });
  }

  // Process payment
  const paymentResult = await processPayment({
    amount: orderData.total,
    currency: 'USD',
    customerId: `user_${userId}`,
    description: `Order #${orderId}`,
  });

  if (!paymentResult.success) {
    return res.status(400).json({ error: paymentResult.error });
  }

  // Update order status
  await db.query(
    'UPDATE orders SET status = $1, transaction_id = $2, paid_at = NOW() WHERE id = $3',
    ['paid', paymentResult.transactionId, orderId]
  );

  res.json({
    success: true,
    transactionId: paymentResult.transactionId,
    order: { ...orderData, status: 'paid' },
  });
});

checkoutRouter.post('/:orderId/refund', async (req: AuthRequest, res) => {
  const { orderId } = req.params;
  const userId = req.userId;

  const order = await db.query(
    'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
    [orderId, userId]
  );

  if (order.rows.length === 0) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const orderData = order.rows[0];

  if (orderData.status !== 'paid') {
    return res.status(400).json({ error: 'Order is not paid' });
  }

  const refundResult = await refundPayment(orderData.transaction_id);

  if (!refundResult.success) {
    return res.status(400).json({ error: refundResult.error });
  }

  // Update order status
  await db.query(
    'UPDATE orders SET status = $1, refunded_at = NOW() WHERE id = $2',
    ['refunded', orderId]
  );

  // Restore stock
  await db.query(
    'UPDATE products SET stock = stock + $1 WHERE id = $2',
    [orderData.quantity, orderData.product_id]
  );

  res.json({ success: true, refundId: refundResult.transactionId });
});
