import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { checkOrigin, handle, HttpError } from "@/lib/http";

export function PATCH(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    const user = await requireUser();
    const body = await req.json();

    if (body.action === "update_profile") {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name || name.length > 255) {
        throw new HttpError(400, "Ingresa un nombre válido.");
      }
      const { rows } = await pool.query(
        "UPDATE users SET name = $1 WHERE id = $2 RETURNING id, email, name, role",
        [name, user.id]
      );
      return Response.json({ user: rows[0] });
    }

    if (body.action === "change_password") {
      const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
      const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

      if (!currentPassword || !newPassword || newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
        throw new HttpError(400, "La nueva contraseña debe tener entre 8 y 72 caracteres.");
      }

      const { rows } = await pool.query("SELECT password FROM users WHERE id = $1", [user.id]);
      if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password))) {
        throw new HttpError(401, "La contraseña actual es incorrecta.");
      }

      const hash = await bcrypt.hash(newPassword, 12);
      await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hash, user.id]);
      return Response.json({ ok: true });
    }

    throw new HttpError(400, "Operación inválida.");
  });
}
