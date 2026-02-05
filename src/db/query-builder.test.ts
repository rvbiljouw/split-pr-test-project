import { QueryBuilder } from './query-builder';

// Mock the db module
jest.mock('./connection', () => ({
  db: {
    query: jest.fn().mockResolvedValue({ rows: [] }),
  },
}));

describe('QueryBuilder', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('select', () => {
    it('should build simple select query', async () => {
      const { db } = require('./connection');
      const builder = new QueryBuilder('users');

      await builder.execute();

      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM users',
        []
      );
    });

    it('should build select with specific fields', async () => {
      const { db } = require('./connection');
      const builder = new QueryBuilder('users');

      await builder.select(['id', 'name']).execute();

      expect(db.query).toHaveBeenCalledWith(
        'SELECT id, name FROM users',
        []
      );
    });
  });

  describe('where', () => {
    it('should add where clause', async () => {
      const { db } = require('./connection');
      const builder = new QueryBuilder('users');

      await builder.where('id', 1).execute();

      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE id = $1',
        [1]
      );
    });

    it('should chain multiple where clauses', async () => {
      const { db } = require('./connection');
      const builder = new QueryBuilder('users');

      await builder.where('active', true).where('role', 'admin').execute();

      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM users WHERE active = $1 AND role = $2',
        [true, 'admin']
      );
    });
  });

  describe('orderBy', () => {
    it('should add order by clause', async () => {
      const { db } = require('./connection');
      const builder = new QueryBuilder('users');

      await builder.orderBy('created_at', 'DESC').execute();

      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM users ORDER BY created_at DESC',
        []
      );
    });
  });

  describe('limit', () => {
    it('should add limit clause', async () => {
      const { db } = require('./connection');
      const builder = new QueryBuilder('users');

      await builder.limit(10).execute();

      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM users LIMIT 10',
        []
      );
    });
  });

  describe('first', () => {
    it('should return first result or null', async () => {
      const { db } = require('./connection');
      db.query.mockResolvedValueOnce({ rows: [{ id: 1, name: 'Test' }] });

      const builder = new QueryBuilder('users');
      const result = await builder.first();

      expect(result).toEqual({ id: 1, name: 'Test' });
    });

    it('should return null when no results', async () => {
      const { db } = require('./connection');
      db.query.mockResolvedValueOnce({ rows: [] });

      const builder = new QueryBuilder('users');
      const result = await builder.first();

      expect(result).toBeNull();
    });
  });
});
