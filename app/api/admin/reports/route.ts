import { pool } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handle } from "@/lib/http";

export function GET() {
  return handle(async () => {
    await requireUser(true);

    const [summaryRes, byMethodRes, byStatusRes, topProductsRes, lowStockRes] = await Promise.all([
      pool.query(`
        SELECT
          COALESCE(SUM(CASE WHEN status <> 'Cancelado' THEN total ELSE 0 END), 0) AS total_revenue,
          COALESCE(AVG(CASE WHEN status <> 'Cancelado' THEN total END), 0) AS avg_ticket,
          COUNT(*) FILTER (WHERE status <> 'Cancelado')::int AS valid_orders,
          COUNT(*) FILTER (WHERE status = 'Cancelado')::int AS cancelled_orders
        FROM orders
      `),
      pool.query(`
        SELECT
          COALESCE(payment_method, 'Sin especificar') AS method,
          COUNT(*)::int AS count,
          COALESCE(SUM(total), 0) AS revenue
        FROM orders
        WHERE status <> 'Cancelado'
        GROUP BY payment_method
        ORDER BY revenue DESC
      `),
      pool.query(`
        SELECT status, COUNT(*)::int AS count
        FROM orders
        GROUP BY status
        ORDER BY count DESC
      `),
      pool.query(`
        SELECT
          p.id,
          p.nombre,
          p.categoria,
          p.imagen,
          SUM(i.quantity)::int AS units_sold,
          SUM(i.quantity * i.price_at_purchase) AS revenue
        FROM order_items i
        JOIN orders o ON o.id = i.order_id AND o.status <> 'Cancelado'
        JOIN products p ON p.id = i.product_id
        GROUP BY p.id
        ORDER BY units_sold DESC, revenue DESC
        LIMIT 8
      `),
      pool.query(`
        SELECT id, nombre, categoria, stock, precio, imagen
        FROM products
        WHERE stock <= 15
        ORDER BY stock ASC, id ASC
        LIMIT 12
      `),
    ]);

    return Response.json({
      summary: summaryRes.rows[0],
      byMethod: byMethodRes.rows,
      byStatus: byStatusRes.rows,
      topProducts: topProductsRes.rows,
      lowStock: lowStockRes.rows,
    });
  });
}
