import { pool } from "@/lib/db";
import { requireStaff, requireUser } from "@/lib/auth";
import { checkOrigin, handle, HttpError, positiveId } from "@/lib/http";

const QUOTE_STATUSES = ["Pendiente", "Contactado", "Cotizado", "Confirmado", "Cancelado"];

export function GET() {
  return handle(async () => {
    await requireStaff();
    const { rows } = await pool.query(
      "SELECT id, full_name, phone, email, event_type, event_date, details, status, created_at FROM event_quotes ORDER BY created_at DESC, id DESC"
    );
    return Response.json(rows);
  });
}

export function POST(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    const body = await req.json();
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const eventType = typeof body.eventType === "string" ? body.eventType.trim() : "";
    const eventDate = typeof body.eventDate === "string" && body.eventDate.trim() ? body.eventDate.trim() : null;
    const details = typeof body.details === "string" ? body.details.trim() : "";

    if (!fullName || fullName.length > 255 || !eventType || eventType.length > 100) {
      throw new HttpError(400, "Completa tu nombre y el tipo de evento.");
    }
    if (!phone && !email) {
      throw new HttpError(400, "Indica al menos un teléfono o correo para contactarte.");
    }

    const { rows } = await pool.query(
      `INSERT INTO event_quotes (full_name, phone, email, event_type, event_date, details)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at`,
      [fullName, phone || null, email || null, eventType, eventDate, details || null]
    );

    return Response.json(rows[0], { status: 201 });
  });
}

export function PATCH(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    await requireStaff();
    const { id, status } = await req.json();
    if (!QUOTE_STATUSES.includes(status)) {
      throw new HttpError(400, "Estado de cotización inválido.");
    }
    const quoteId = positiveId(id);
    const res = await pool.query("UPDATE event_quotes SET status = $1 WHERE id = $2", [status, quoteId]);
    if (!res.rowCount) throw new HttpError(404, "Cotización no encontrada.");
    return Response.json({ ok: true });
  });
}

export function DELETE(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    await requireUser(true);
    const quoteId = positiveId(new URL(req.url).searchParams.get("id"));
    const res = await pool.query("DELETE FROM event_quotes WHERE id = $1", [quoteId]);
    if (!res.rowCount) throw new HttpError(404, "Cotización no encontrada.");
    return Response.json({ ok: true });
  });
}
