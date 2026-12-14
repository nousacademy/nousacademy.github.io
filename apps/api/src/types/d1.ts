/**
 * Minimal D1 binding surface used by the Worker. Avoids pulling in
 * @cloudflare/workers-types just for the analytics endpoint.
 */
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}
