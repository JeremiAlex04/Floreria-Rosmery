import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { pool } from "./db";
import { HttpError } from "./http";
import type { User } from "./api-client";

const cookieName = "rosmery_session";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const result = await pool.query<User>(
    `SELECT u.id, u.email, u.name, u.role FROM users u JOIN sessions s ON s.user_id = u.id
     WHERE s.token_hash = $1 AND s.expires_at > now()`, [digest(token)]);
  return result.rows[0] || null;
}

export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Inicia sesión para continuar.");
  if (admin && user.role !== "admin") throw new HttpError(403, "Se requiere una cuenta administrativa.");
  return user;
}

export async function requireStaff() {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Inicia sesión para continuar.");
  if (user.role !== "admin" && user.role !== "worker") {
    throw new HttpError(403, "Se requiere una cuenta de trabajador o administrador.");
  }
  return user;
}

export async function authenticate(input: Record<string, unknown>, secure: boolean) {
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = input.password;
  if (!email || email.length > 255 || typeof password !== "string" || !password || Buffer.byteLength(password) > 72)
    throw new HttpError(400, "Revisa tu correo y contraseña.");
  if (input.action === "register") {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name || name.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8)
      throw new HttpError(400, "Indica tu nombre, un correo válido y una contraseña de al menos 8 caracteres.");
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      "INSERT INTO users (name,email,password) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id",
      [name, email, hash]);
    if (!result.rowCount) throw new HttpError(409, "Ese correo ya está registrado.");
    return { registered: true };
  }
  if (input.action !== "login") throw new HttpError(400, "Operación inválida.");
  const { rows } = await pool.query("SELECT id,email,name,role,password FROM users WHERE email=$1", [email]);
  if (!rows[0] || !(await bcrypt.compare(password, rows[0].password))) throw new HttpError(401, "Credenciales inválidas.");
  const { id, name, role } = rows[0];
  const token = randomBytes(32).toString("hex");
  await pool.query("INSERT INTO sessions VALUES ($1,$2,now() + interval '7 days')", [digest(token), id]);
  (await cookies()).set(cookieName, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 604800 });
  return { user: { id, name, role, email } };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await pool.query("DELETE FROM sessions WHERE token_hash=$1", [digest(token)]);
  jar.delete(cookieName);
}
