import { processPayment, refundPayment, PaymentDetails } from './payment';

describe('Payment Service', () => {
  describe('processPayment', () => {
    it('should reject invalid amounts', async () => {
      const details: PaymentDetails = {
        amount: 0,
        currency: 'USD',
        customerId: 'user_1',
        description: 'Test payment',
      };

      const result = await processPayment(details);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid amount');
    });

    it('should reject negative amounts', async () => {
      const details: PaymentDetails = {
        amount: -100,
        currency: 'USD',
        customerId: 'user_1',
        description: 'Test payment',
      };

      const result = await processPayment(details);
      expect(result.success).toBe(false);
    });

    it('should process valid payment', async () => {
      const details: PaymentDetails = {
        amount: 100,
        currency: 'USD',
        customerId: 'user_1',
        description: 'Test payment',
      };

      // Run multiple times to handle random failures
      let successCount = 0;
      for (let i = 0; i < 20; i++) {
        const result = await processPayment(details);
        if (result.success) {
          successCount++;
          expect(result.transactionId).toBeDefined();
          expect(result.transactionId).toMatch(/^txn_/);
        }
      }
      // At least some should succeed (90% success rate)
      expect(successCount).toBeGreaterThan(10);
    });
  });

  describe('refundPayment', () => {
    it('should process refund', async () => {
      const result = await refundPayment('txn_123456');
      expect(result.success).toBe(true);
      expect(result.transactionId).toBe('refund_txn_123456');
    });
  });
});
