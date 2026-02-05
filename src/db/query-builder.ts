// Simple query builder to reduce SQL duplication

import { db } from './connection';

export class QueryBuilder<T> {
  private table: string;
  private conditions: string[] = [];
  private params: unknown[] = [];
  private selectFields: string = '*';
  private orderByField?: string;
  private limitCount?: number;

  constructor(table: string) {
    this.table = table;
  }

  select(fields: string | string[]): this {
    this.selectFields = Array.isArray(fields) ? fields.join(', ') : fields;
    return this;
  }

  where(field: string, value: unknown): this {
    this.params.push(value);
    this.conditions.push(`${field} = $${this.params.length}`);
    return this;
  }

  whereIn(field: string, values: unknown[]): this {
    const placeholders = values.map((_, i) => `$${this.params.length + i + 1}`).join(', ');
    this.params.push(...values);
    this.conditions.push(`${field} IN (${placeholders})`);
    return this;
  }

  orderBy(field: string, direction: 'ASC' | 'DESC' = 'ASC'): this {
    this.orderByField = `${field} ${direction}`;
    return this;
  }

  limit(count: number): this {
    this.limitCount = count;
    return this;
  }

  async execute(): Promise<T[]> {
    let sql = `SELECT ${this.selectFields} FROM ${this.table}`;

    if (this.conditions.length > 0) {
      sql += ` WHERE ${this.conditions.join(' AND ')}`;
    }

    if (this.orderByField) {
      sql += ` ORDER BY ${this.orderByField}`;
    }

    if (this.limitCount) {
      sql += ` LIMIT ${this.limitCount}`;
    }

    const result = await db.query(sql, this.params);
    return result.rows as T[];
  }

  async first(): Promise<T | null> {
    this.limitCount = 1;
    const results = await this.execute();
    return results[0] || null;
  }
}

export function query<T>(table: string): QueryBuilder<T> {
  return new QueryBuilder<T>(table);
}
