/**
 * Minimal D1 binding surface used by the Worker. Avoids pulling in
 * @cloudflare/workers-types just for the analytics endpoints.
 */
export interface D1Result<T = unknown> {
  results: T[];
  success?: boolean;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}
