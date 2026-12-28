import { requireStaff, requireUser } from "@/lib/auth";
import { pool, transaction } from "@/lib/db";
import { checkOrigin, handle, HttpError, positiveId } from "@/lib/http";
import { orderStatuses, paymentMethods, voucherRequiredMethods, maxVoucherBytes } from "@/lib/order-options";

export function GET(req: Request) {
  return handle(async () => {
    const id = new URL(req.url).searchParams.get("id");
    if (id !== null) {
      const user = await requireUser();
      const isStaff = user.role === "admin" || user.role === "worker";
      const { rows } = await pool.query("SELECT status FROM orders WHERE id=$1 AND (user_id=$2 OR $3)", [positiveId(id), user.id, isStaff]);
      if (!rows[0]) throw new HttpError(404, "No encontramos ese pedido en tu cuenta.");
      return Response.json(rows[0]);
    }
    if (new URL(req.url).searchParams.has("mine")) {
      const user = await requireUser();
      const { rows } = await pool.query(`
        SELECT
          o.id,
          o.created_at,
          o.total,
          o.status,
          o.payment_method,
          o.shipping_address,
          o.contact_info,
          CASE WHEN v.order_id IS NOT NULL THEN '/api/orders/' || o.id || '/voucher'
               WHEN o.voucher_url ~ '^https://' THEN o.voucher_url END AS voucher_url,
          COALESCE(
            (SELECT json_agg(json_build_object(
              'product_id', i.product_id,
              'nombre', p.nombre,
              'imagen', p.imagen,
              'quantity', i.quantity,
              'price_at_purchase', i.price_at_purchase
            ) ORDER BY i.id)
            FROM order_items i
            LEFT JOIN products p ON p.id = i.product_id
            WHERE i.order_id = o.id),
            '[]'::json
          ) AS items
        FROM orders o
        LEFT JOIN order_vouchers v ON v.order_id = o.id
        WHERE o.user_id = $1
        ORDER BY o.created_at DESC, o.id DESC
      `, [user.id]);
      return Response.json(rows);
    }
    await requireStaff();
    const { rows } = await pool.query(`
      SELECT
        o.id,
        o.created_at,
        o.total,
        o.status,
        o.payment_method,
        o.shipping_address,
        o.contact_info,
        COALESCE(u.name, u.email, 'Cliente') AS customer_name,
        CASE WHEN v.order_id IS NOT NULL THEN '/api/orders/' || o.id || '/voucher'
             WHEN o.voucher_url ~ '^https://' THEN o.voucher_url END AS voucher_url,
        COALESCE(
          (SELECT json_agg(json_build_object(
            'product_id', i.product_id,
            'nombre', p.nombre,
            'imagen', p.imagen,
            'quantity', i.quantity,
            'price_at_purchase', i.price_at_purchase
          ) ORDER BY i.id)
          FROM order_items i
          LEFT JOIN products p ON p.id = i.product_id
          WHERE i.order_id = o.id),
          '[]'::json
        ) AS items
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      LEFT JOIN order_vouchers v ON v.order_id = o.id
      ORDER BY o.created_at DESC, o.id DESC
    `);
    return Response.json(rows);
  });
}

export function PATCH(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    await requireStaff();
    const { id, status } = await req.json();
    if (!orderStatuses.includes(status)) throw new HttpError(400, "Estado inválido.");
    const orderId = positiveId(id);
    await transaction(async client => {
      const current = await client.query("SELECT status,request_id FROM orders WHERE id=$1 FOR UPDATE", [orderId]);
      if (!current.rows[0]) throw new HttpError(404, "Pedido desconocido.");
      const previous = current.rows[0].status;
      if (previous === status) return;
      if (current.rows[0].request_id && (status === "Cancelado" || previous === "Cancelado")) {
        const items = await client.query(
          "SELECT p.id,p.stock,i.quantity FROM products p JOIN order_items i ON i.product_id=p.id WHERE i.order_id=$1 ORDER BY p.id FOR UPDATE OF p",
          [orderId]);
        for (const item of items.rows) {
          const delta = status === "Cancelado" ? item.quantity : -item.quantity;
          if (item.stock + delta < 0) throw new HttpError(409, "Stock insuficiente para reabrir el pedido.");
          await client.query("UPDATE products SET stock=stock+$1 WHERE id=$2", [delta, item.id]);
        }
      }
      await client.query("UPDATE orders SET status=$1 WHERE id=$2", [status, orderId]);
    });
    return Response.json({ ok: true });
  });
}

function cartItems(raw: FormDataEntryValue | null) {
  let items;
  try { items = JSON.parse(String(raw)); } catch { throw new HttpError(400, "Carrito inválido."); }
  if (!Array.isArray(items) || !items.length || items.length > 100) throw new HttpError(400, "Revisa los productos del carrito.");
  const quantities = new Map<number, { quantity: number; price: number }>();
  for (const item of items) {
    const id = positiveId(item?.id);
    if (!Number.isInteger(item.quantity) || item.quantity <= 0 || item.quantity > 999 || quantities.has(id))
      throw new HttpError(400, "Cantidad inválida.");
    if (!Number.isFinite(item.precio)) throw new HttpError(400, "Precio inválido.");
    quantities.set(id, { quantity: item.quantity, price: item.precio });
  }
  return quantities;
}

function voucherType(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "image/png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  throw new HttpError(400, "Adjunta una imagen PNG, JPEG o WebP.");
}

export function POST(req: Request) {
  return handle(async () => {
    checkOrigin(req);
    const user = await requireUser();
    if (Number(req.headers.get("content-length")) > maxVoucherBytes + 65536) throw new HttpError(413, "El comprobante supera 4 MB.");
    const form = await req.formData();
    const quantities = cartItems(form.get("items"));
    const method = String(form.get("method"));
    const key = String(form.get("requestId"));
    const address = String(form.get("address") || "").trim();
    const reference = String(form.get("reference") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const deliveryDate = String(form.get("deliveryDate") || "").trim();
    const deliverySlot = String(form.get("deliverySlot") || "").trim();
    const dedication = String(form.get("dedication") || "").trim().slice(0, 300);
    const cardLast4 = String(form.get("cardLast4") || "").replace(/\D/g, "").slice(-4);

    if (!paymentMethods.includes(method) || !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(key))
      throw new HttpError(400, "Datos de pedido inválidos.");
    if (!address || address.length > 300 || !phone || phone.length > 50)
      throw new HttpError(400, "Indica la dirección de entrega y un teléfono de contacto.");

    const needsVoucher = voucherRequiredMethods.includes(method);
    let voucherData: { mime: string; bytes: Buffer } | null = null;
    if (needsVoucher) {
      const file = form.get("voucher");
      if (!(file instanceof File) || !file.size || file.size > maxVoucherBytes)
        throw new HttpError(400, "Adjunta un comprobante de hasta 4 MB.");
      const bytes = Buffer.from(await file.arrayBuffer());
      voucherData = { mime: voucherType(bytes), bytes };
    }

    if (method === "Tarjeta (Débito/Crédito)" && cardLast4.length !== 4) {
      throw new HttpError(400, "Completa los datos de tu tarjeta para confirmar el pago.");
    }

    const initialStatus = method === "Tarjeta (Débito/Crédito)" ? "Recibido" : "Pendiente";
    const shippingAddress: Record<string, string> = { address };
    if (reference) shippingAddress.reference = reference;
    if (deliveryDate) shippingAddress.deliveryDate = deliveryDate;
    if (deliverySlot) shippingAddress.deliverySlot = deliverySlot;
    if (dedication) shippingAddress.dedication = dedication;
    const contactInfo = cardLast4 ? { email: user.email, phone, cardLast4 } : { email: user.email, phone };

    const order = await transaction(async client => {
      // La clave única también serializa dos confirmaciones simultáneas del mismo carrito.
      const created = await client.query(`INSERT INTO orders(user_id,total,status,payment_method,shipping_address,contact_info,request_id)
        VALUES ($1,0,$2,$3,$4,$5,$6) ON CONFLICT (user_id,request_id) DO NOTHING RETURNING id`,
        [user.id, initialStatus, method, shippingAddress, contactInfo, key]);
      if (!created.rowCount) {
        const existing = await client.query("SELECT id,total,status FROM orders WHERE user_id=$1 AND request_id=$2", [user.id, key]);
        return existing.rows[0];
      }
      const id = created.rows[0].id;
      const products = await client.query("SELECT id,precio,stock FROM products WHERE id=ANY($1::int[]) ORDER BY id FOR UPDATE", [[...quantities.keys()]]);
      if (products.rowCount !== quantities.size) throw new HttpError(409, "Un producto ya no está disponible.");
      for (const product of products.rows) {
        const { quantity: qty, price } = quantities.get(product.id)!;
        if (product.precio !== price) throw new HttpError(409, "El precio cambió. Actualiza el producto en tu carrito antes de confirmar.");
        if (product.stock < qty || product.precio <= 0) throw new HttpError(409, "Revisa el stock y el precio del carrito.");
        await client.query("INSERT INTO order_items(order_id,product_id,quantity,price_at_purchase) VALUES ($1,$2,$3,$4)", [id, product.id, qty, product.precio]);
        await client.query("UPDATE products SET stock=stock-$1 WHERE id=$2", [qty, product.id]);
      }
      if (voucherData) {
        await client.query("INSERT INTO order_vouchers(order_id,mime_type,contents) VALUES ($1,$2,$3)", [id, voucherData.mime, voucherData.bytes]);
      }
      const result = await client.query(`UPDATE orders SET total=(SELECT SUM(price_at_purchase*quantity) FROM order_items WHERE order_id=$1)
        WHERE id=$1 RETURNING id,total,status`, [id]);
      return result.rows[0];
    });
    return Response.json(order, { status: 201 });
  });
}
