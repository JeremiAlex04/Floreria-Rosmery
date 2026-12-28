import { pool } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { handle } from "@/lib/http";

export function GET() {
  return handle(async () => {
    const user = await requireStaff();
    const [statsRes, ordersRes, quotesRes] = await Promise.all([
      pool.query(`SELECT
        COALESCE(SUM(CASE WHEN status <> 'Cancelado' THEN total ELSE 0 END), 0) AS "totalSales",
        COUNT(*)::int AS "orderCount",
        COUNT(*) FILTER (WHERE status IN ('Pendiente', 'Recibido', 'Preparando', 'En Camino'))::int AS "activeOrders",
        (SELECT COUNT(*)::int FROM users WHERE role = 'user') AS "customerCount",
        (SELECT COUNT(*)::int FROM products) AS "productCount",
        (SELECT COUNT(*)::int FROM products WHERE stock <= 10) AS "lowStockCount",
        (SELECT COUNT(*)::int FROM event_quotes) AS "quoteCount"
      FROM orders`),
      pool.query(`SELECT o.id, o.created_at, o.total, o.status, o.payment_method,
        COALESCE(u.name, u.email, 'Cliente') AS "customerName"
        FROM orders o
        LEFT JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC, o.id DESC
        LIMIT 6`),
      pool.query(`SELECT id, full_name, event_type, phone, email, created_at
        FROM event_quotes
        ORDER BY created_at DESC, id DESC
        LIMIT 4`),
    ]);
    const stats = statsRes.rows[0];
    return Response.json({
      role: user.role,
      stats: user.role === "admin" ? stats : { ...stats, totalSales: null },
      orders: ordersRes.rows,
      quotes: quotesRes.rows,
    });
  });
}
