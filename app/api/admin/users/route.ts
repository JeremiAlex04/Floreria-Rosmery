import { pool } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { checkOrigin, handle, HttpError, positiveId } from "@/lib/http";

export function GET() {
  return handle(async () => {
    await requireUser(true);
    const { rows } = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        u.created_at,
        COUNT(o.id)::int AS order_count,
        COALESCE(SUM(CASE WHEN o.status <> 'Cancelado' THEN o.total ELSE 0 END), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC, u.id DESC
    `);
    return Response.json(rows);
  });
}

export function PATCH(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    const admin = await requireUser(true);
    const { id, role } = await req.json();
    const targetId = positiveId(id);

    if (role !== "admin" && role !== "worker" && role !== "user") {
      throw new HttpError(400, "Rol inválido.");
    }
    if (targetId === admin.id && role !== "admin") {
      throw new HttpError(400, "No puedes quitar tu propio rol de administrador.");
    }

    const res = await pool.query("UPDATE users SET role = $1 WHERE id = $2", [role, targetId]);
    if (!res.rowCount) throw new HttpError(404, "Usuario no encontrado.");
    return Response.json({ ok: true });
  });
}
