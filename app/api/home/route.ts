import { pool } from "@/lib/db";
import { handle } from "@/lib/http";

export function GET() {
  return handle(async () => {
    const [
      slidesRes,
      promoRes,
      testRes,
      popularRes,
      benefitsRes,
      categoriesRes,
      stepsRes,
      galleryRes,
      settingsRes,
      statsRes,
    ] = await Promise.all([
      pool.query(
        'SELECT id, subtitle, title, description, cta_text, cta_link, image_url FROM hero_slides WHERE active = true ORDER BY "order", id'
      ),
      pool.query(
        `SELECT id, title, description, image_url, original_price, sale_price, cta_link, expires_at
         FROM promotions WHERE active = true ORDER BY id DESC LIMIT 1`
      ),
      pool.query(
        "SELECT id, name, role, avatar_url, text, rating FROM testimonials WHERE active = true ORDER BY id DESC"
      ),
      pool.query(
        "SELECT id, nombre, descripcion, precio, categoria, ocasion, imagen, stock, popular FROM products WHERE popular = true ORDER BY id DESC LIMIT 4"
      ),
      pool.query(
        'SELECT id, icon, title, description, "order" FROM benefits WHERE active = true ORDER BY "order", id'
      ),
      pool.query(
        'SELECT id, title, slug, image_url, "order" FROM categories WHERE active = true ORDER BY "order", id'
      ),
      pool.query(
        'SELECT id, icon, title, description, color_class, "order" FROM buying_steps WHERE active = true ORDER BY "order", id'
      ),
      pool.query(
        'SELECT id, image_url, alt_text, "order" FROM gallery_images WHERE active = true ORDER BY "order", id'
      ),
      pool.query(
        `SELECT id, phone, whatsapp, email, address, schedule_mon_sat, instagram_url, facebook_url, tiktok_url, map_iframe_url
         FROM company_settings ORDER BY id ASC LIMIT 1`
      ),
      pool.query(
        `SELECT
           (SELECT COUNT(*)::int FROM orders) AS total_orders,
           (SELECT COUNT(*)::int FROM users WHERE role = 'user') AS total_customers,
           (SELECT COUNT(*)::int FROM products) AS total_products`
      ),
    ]);

    const rawPromo = promoRes.rows[0] ?? null;
    const promotion = rawPromo
      ? {
          ...rawPromo,
          discount_percent:
            rawPromo.original_price > 0
              ? Math.round(((rawPromo.original_price - rawPromo.sale_price) / rawPromo.original_price) * 100)
              : 0,
        }
      : null;

    const stats = statsRes.rows[0] ?? {
      total_orders: 0,
      total_customers: 0,
      total_products: 0,
    };

    return Response.json(
      {
        heroSlides: slidesRes.rows,
        promotion,
        testimonials: testRes.rows,
        popularProducts: popularRes.rows,
        benefits: benefitsRes.rows,
        categories: categoriesRes.rows,
        buyingSteps: stepsRes.rows,
        galleryImages: galleryRes.rows,
        companySettings: settingsRes.rows[0] ?? null,
        stats,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=15, stale-while-revalidate=60",
        },
      }
    );
  });
}
