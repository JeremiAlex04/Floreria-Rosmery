import { Pool, types, type PoolClient } from "pg";

// Los precios del catálogo son DECIMAL(10,2). La interfaz los muestra como números.
types.setTypeParser(types.builtins.NUMERIC, Number);
export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "floreriarosmery",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  connectionTimeoutMillis: 5000,
});

export async function transaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
