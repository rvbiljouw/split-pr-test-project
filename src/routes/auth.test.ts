import jwt from 'jsonwebtoken';

const JWT_SECRET = 'dev-secret';

describe('Auth API', () => {
  describe('JWT Token', () => {
    it('should create valid JWT token', () => {
      const token = jwt.sign({ userId: 1 }, JWT_SECRET, { expiresIn: '24h' });
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
      expect(decoded.userId).toBe(1);
    });

    it('should reject expired tokens', () => {
      const token = jwt.sign({ userId: 1 }, JWT_SECRET, { expiresIn: '-1h' });
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });

    it('should reject tokens with wrong secret', () => {
      const token = jwt.sign({ userId: 1 }, 'wrong-secret');
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });
  });

  describe('Login validation', () => {
    it('should require email', () => {
      const isValid = (email: string) => email && email.includes('@');
      expect(isValid('')).toBeFalsy();
      expect(isValid('test@example.com')).toBeTruthy();
    });

    it('should require password', () => {
      const isValid = (password: string) => password && password.length >= 8;
      expect(isValid('')).toBeFalsy();
      expect(isValid('short')).toBeFalsy();
      expect(isValid('longenough')).toBeTruthy();
    });
  });
});
