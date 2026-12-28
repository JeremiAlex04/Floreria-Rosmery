import { requireUser } from "@/lib/auth";
import { pool } from "@/lib/db";
import { handle, HttpError, positiveId } from "@/lib/http";

export function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const user = await requireUser();
    const isStaff = user.role === "admin" || user.role === "worker";
    const { rows } = await pool.query(`SELECT v.mime_type,v.contents FROM order_vouchers v JOIN orders o ON o.id=v.order_id
      WHERE o.id=$1 AND (o.user_id=$2 OR $3)`, [positiveId((await ctx.params).id), user.id, isStaff]);
    if (!rows[0]) throw new HttpError(404, "Comprobante no disponible.");
    return new Response(new Uint8Array(rows[0].contents), { headers: { "Content-Type": rows[0].mime_type,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
  });
}
