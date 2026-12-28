import { pool } from "@/lib/db";
import { requireStaff, requireUser } from "@/lib/auth";
import { HttpError, checkOrigin, handle, positiveId } from "@/lib/http";

const columns: Record<string, string> = {
  products: "nombre descripcion precio categoria ocasion imagen stock popular",
  hero_slides: "subtitle title description cta_text cta_link image_url order active",
  promotions: "title description image_url original_price sale_price cta_link active expires_at",
  testimonials: "name role avatar_url text rating active",
  benefits: "icon title description order active",
  categories: "title slug image_url order active",
  buying_steps: "icon title description color_class order active",
  gallery_images: "image_url alt_text order active",
  company_settings: "phone whatsapp email address schedule_mon_sat instagram_url facebook_url tiktok_url map_iframe_url",
  homepage_stats: "total_orders total_customers total_products",
};
type Context = { params: Promise<{ resource: string }> };
async function table(ctx: Context) {
  const { resource } = await ctx.params;
  if (!Object.hasOwn(columns, resource)) throw new HttpError(404, "Recurso desconocido.");
  return resource;
}

export function GET(request: Request, ctx: Context) {
  return handle(async () => {
    const name = await table(ctx);
    const params = new URL(request.url).searchParams;
    const admin = params.has("admin");
    if (admin) {
      if (name === "products") await requireStaff();
      else await requireUser(true);
    }
    const conditions: string[] = [];
    const values: number[] = [];
    if (params.has("id")) {
      values.push(positiveId(params.get("id")));
      conditions.push("id=$1");
    }
    if (!admin && columns[name].split(" ").includes("active")) conditions.push("active=true");
    const popular = name === "products" && params.has("popular");
    if (popular) conditions.push("popular=true");
    const order = columns[name].split(" ").includes("order") ? '"order", id' : "id DESC";
    const where = conditions.length ? " WHERE " + conditions.join(" AND ") : "";
    const result = await pool.query(`SELECT * FROM "${name}"${where} ORDER BY ${order}${popular ? " LIMIT 4" : ""}`, values);
    return Response.json(result.rows, {
      headers: admin
        ? { "Cache-Control": "no-store" }
        : { "Cache-Control": "public, max-age=15, stale-while-revalidate=60" },
    });
  });
}

async function mutate(request: Request, ctx: Context) {
  checkOrigin(request);
  const name = await table(ctx);
  if (name === "products" && request.method === "PATCH") {
    await requireStaff();
  } else {
    await requireUser(true);
  }
  const id = request.method === "POST" ? null : positiveId(new URL(request.url).searchParams.get("id"));
  if (request.method === "DELETE") {
    const result = await pool.query(`DELETE FROM "${name}" WHERE id=$1`, [id]);
    if (!result.rowCount) throw new HttpError(404, "Registro desconocido.");
  } else {
    const input = await request.json();
    const keys = columns[name].split(" ").filter(k => Object.hasOwn(input, k));
    if (!keys.length) throw new HttpError(400, "Faltan los campos para guardar.");
    if (name === "products" && (keys.includes("precio") && !(Number(input.precio) > 0) ||
        keys.includes("stock") && (!Number.isInteger(Number(input.stock)) || Number(input.stock) < 0)))
      throw new HttpError(400, "Revisa el precio y el stock.");
    const values = keys.map(k => input[k]);
    const fields = keys.map(k => `"${k}"`);
    const slots = keys.map((_, i) => "$" + (i + 1));
    const sql = id === null
      ? `INSERT INTO "${name}" (${fields.join(",")}) VALUES (${slots.join(",")})`
      : `UPDATE "${name}" SET ${fields.map((field, i) => field + "=" + slots[i]).join(",")} WHERE id=$${values.length + 1}`;
    if (id !== null) values.push(id);
    const result = await pool.query(sql, values);
    if (!result.rowCount) throw new HttpError(404, "Registro desconocido.");
  }
  return Response.json({ ok: true });
}

export function POST(req: Request, ctx: Context) { return handle(() => mutate(req, ctx)); }
export const PATCH = POST;
export const DELETE = POST;
