import bcrypt from "bcryptjs";
import pg from "pg";
import { plants } from "../app/API_Plantas.ts";

const client = new pg.Client({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "floreriarosmery",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || 200319,
});

try {
  await client.connect();
  await client.query("BEGIN");

  // 1. Usuarios demo
  const adminHash = await bcrypt.hash("Admin123!", 12);
  const workerHash = await bcrypt.hash("Trabajador123!", 12);
  const clientHash = await bcrypt.hash("Cliente123!", 12);

  await client.query(
    `INSERT INTO users (email, password, name, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
    ["admin@floreriarosmery.com", adminHash, "Administrador Rosmery"]
  );

  await client.query(
    `INSERT INTO users (email, password, name, role)
     VALUES ($1, $2, $3, 'worker')
     ON CONFLICT (email) DO UPDATE SET role = 'worker'`,
    ["trabajador@floreriarosmery.com", workerHash, "Trabajador Florista"]
  );

  const clientUserRes = await client.query(
    `INSERT INTO users (email, password, name, role)
     VALUES ($1, $2, $3, 'user')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    ["cliente@floreriarosmery.com", clientHash, "Cliente Demo"]
  );
  const clientUserId = clientUserRes.rows[0].id;

  // 2. Productos desde API_Plantas.ts
  let insertedProducts = 0;
  for (const plant of plants) {
    const res = await client.query(
      `INSERT INTO products (nombre, precio, categoria, descripcion, stock, popular, imagen, ocasion)
       SELECT $1::varchar, $2::numeric, $3, $4, 50, $5, $6, $7
       WHERE NOT EXISTS (SELECT 1 FROM products WHERE nombre = $1)`,
      [
        plant.nombre,
        plant.precio,
        plant.categoria,
        `Arreglo floral de ${plant.categoria}.`,
        Boolean(plant.popular),
        plant.imagen,
        plant.ocasion,
      ]
    );
    insertedProducts += res.rowCount || 0;
  }

  // 3. Hero slides
  const { rows: heroCount } = await client.query("SELECT COUNT(*)::int AS c FROM hero_slides");
  if (heroCount[0].c === 0) {
    await client.query(
      `INSERT INTO hero_slides (subtitle, title, description, cta_text, cta_link, image_url, "order", active)
       VALUES
       ('Colección Especial', 'Sorprende con Amor', 'Arreglos florales frescos diseñados a mano para cada ocasión especial.', 'Ver Catálogo', '/catalogo', '/img/img-carrusel/foto1.jpg', 1, true),
       ('Entrega el mismo día', 'Flores Frescas Todo el Año', 'Rosas, tulipanes, girasoles y cajas de lujo directo a la puerta.', 'Explorar Arreglos', '/catalogo', '/img/img-carrusel/foto2.jpg', 2, true),
       ('Eventos y Bodas', 'Momentos Inolvidables', 'Decoración floral personalizada para bodas, aniversarios y eventos.', 'Ver Eventos', '/eventos', '/img/img-carrusel/foto3.jpg', 3, true)`
    );
  }

  // 4. Promociones
  const { rows: promoCount } = await client.query("SELECT COUNT(*)::int AS c FROM promotions");
  if (promoCount[0].c === 0) {
    await client.query(
      `INSERT INTO promotions (title, description, image_url, original_price, sale_price, cta_link, active, expires_at)
       VALUES
       ('Box de Rosas Premium', 'Aprovecha nuestro precio especial en cajas de rosas frescas con envío gratis en Lima.', '/img/img-promocion/Promocion1.jpg', 180.00, 139.00, '/catalogo', true, NOW() + INTERVAL '7 days')`
    );
  }

  // 5. Testimonios
  const { rows: testCount } = await client.query("SELECT COUNT(*)::int AS c FROM testimonials");
  if (testCount[0].c === 0) {
    await client.query(
      `INSERT INTO testimonials (name, role, avatar_url, text, rating, active)
       VALUES
       ('María Fernanda López', 'Cliente Frecuente', '', 'Las flores llegaron fresquísimas y puntuales. La presentación superó mis expectativas.', 5, true),
       ('Carlos Mendoza', 'Comprador Verificado', '','Pedí una caja de rosas para nuestro aniversario y a mi esposa le encantó. 100% recomendado.', 5, true),
       ('Lucía Paredes', 'Cliente', '', 'Muy buena atención por WhatsApp y el proceso de compra con Yape fue rapidísimo.', 5, true)`
    );
  }

  // 6. Beneficios
  const { rows: benCount } = await client.query("SELECT COUNT(*)::int AS c FROM benefits");
  if (benCount[0].c === 0) {
    await client.query(
      `INSERT INTO benefits (icon, title, description, "order", active)
       VALUES
       ('truck', 'Envío el Mismo Día', 'Entregas rápidas y seguras en todo Lima Metropolitana.', 1, true),
       ('award', 'Flores 100% Frescas', 'Seleccionamos cada tallo diariamente para máxima duración.', 2, true),
       ('shield', 'Pago Seguro', 'Aceptamos Yape, Plin y transferencias bancarias verificadas.', 3, true),
       ('heart', 'Diseño Artesanal', 'Cada arreglo es preparado a mano por floristas expertos.', 4, true)`
    );
  }

  // 7. Categorías
  const { rows: catCount } = await client.query("SELECT COUNT(*)::int AS c FROM categories");
  if (catCount[0].c === 0) {
    await client.query(
      `INSERT INTO categories (title, slug, image_url, "order", active)
       VALUES
       ('Aniversario', 'Aniversario', '/img/img-catalogo/C-Aniversario.jpg', 1, true),
       ('Cumpleaños', 'Cumpleaños', '/img/img-catalogo/C-Cumpleaños.jpg', 2, true),
       ('Rosas', 'Rosas', '/img/img-catalogo/C-Rosas.jpg', 3, true),
       ('Girasoles', 'Girasoles', '/img/img-catalogo/C-Girasoles.jpg', 4, true),
       ('Tulipanes', 'Tulipanes', '/img/img-catalogo/C-Tulipanes.jpg', 5, true),
       ('Arreglos en Caja', 'Arreglos en Caja', '/img/img-catalogo/C-Arregloscaja.jpg', 6, true)`
    );
  }

  // 8. Pasos de compra
  const { rows: stepCount } = await client.query("SELECT COUNT(*)::int AS c FROM buying_steps");
  if (stepCount[0].c === 0) {
    await client.query(
      `INSERT INTO buying_steps (icon, title, description, color_class, "order", active)
       VALUES
       ('search', '1. Elige tu arreglo', 'Explora nuestro catálogo por ocasión o tipo de flor.', 'bg-pink-400', 1, true),
       ('cart', '2. Agrega al carrito', 'Selecciona la cantidad y revisa tu resumen de compra.', 'bg-rose-400', 2, true),
       ('card', '3. Realiza el pago', 'Paga con Yape, Plin o BCP y sube tu comprobante.', 'bg-fuchsia-400', 3, true),
       ('gift', '4. Recibe tu pedido', 'Preparamos y entregamos tu arreglo en la fecha acordada.', 'bg-pink-500', 4, true)`
    );
  }

  // 9. Galería
  const { rows: galCount } = await client.query("SELECT COUNT(*)::int AS c FROM gallery_images");
  if (galCount[0].c === 0) {
    await client.query(
      `INSERT INTO gallery_images (image_url, alt_text, "order", active)
       VALUES
       ('/img/img-tarjeta/f1.jpg', 'Arreglo floral Rosmery 1', 1, true),
       ('/img/img-tarjeta/f2.jpg', 'Arreglo floral Rosmery 2', 2, true),
       ('/img/img-tarjeta/f3.jpg', 'Arreglo floral Rosmery 3', 3, true),
       ('/img/img-tarjeta/f4.jpg', 'Arreglo floral Rosmery 4', 4, true),
       ('/img/img-tarjeta/f5.jpg', 'Arreglo floral Rosmery 5', 5, true),
       ('/img/img-tarjeta/f6.jpg', 'Arreglo floral Rosmery 6', 6, true)`
    );
  }

  // 10. Pedidos demo (solo si no hay pedidos aún)
  const { rows: orderCount } = await client.query("SELECT COUNT(*)::int AS c FROM orders");
  if (orderCount[0].c === 0) {
    const { rows: sampleProducts } = await client.query(
      "SELECT id, precio FROM products ORDER BY id ASC LIMIT 2"
    );
    if (sampleProducts.length >= 2) {
      const p1 = sampleProducts[0];
      const p2 = sampleProducts[1];

      const o1 = await client.query(
        `INSERT INTO orders (user_id, total, status, payment_method, contact_info)
         VALUES ($1, $2, 'Entregado', 'Yape', $3) RETURNING id`,
        [clientUserId, p1.precio, { email: "cliente@floreriarosmery.com" }]
      );
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
         VALUES ($1, $2, 1, $3)`,
        [o1.rows[0].id, p1.id, p1.precio]
      );

      const o2 = await client.query(
        `INSERT INTO orders (user_id, total, status, payment_method, contact_info)
         VALUES ($1, $2, 'Preparando', 'Plin', $3) RETURNING id`,
        [clientUserId, p2.precio, { email: "cliente@floreriarosmery.com" }]
      );
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
         VALUES ($1, $2, 1, $3)`,
        [o2.rows[0].id, p2.id, p2.precio]
      );
    }
  }

  await client.query("COMMIT");
  console.log(`Seed completado. Productos nuevos insertados: ${insertedProducts}.`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  await client.end();
}
