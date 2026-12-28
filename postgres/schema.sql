BEGIN;
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  categoria VARCHAR(100),
  ocasion TEXT[] DEFAULT '{}',
  imagen TEXT,
  stock INTEGER DEFAULT 0,
  popular BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pendiente',
  payment_method VARCHAR(50),
  voucher_url TEXT,
  shipping_address JSONB DEFAULT '{}',
  contact_info JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id),
  product_id INTEGER REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price_at_purchase DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS hero_slides (
  id SERIAL PRIMARY KEY,
  subtitle TEXT,
  title TEXT NOT NULL,
  description TEXT,
  cta_text TEXT DEFAULT 'Ver Catálogo',
  cta_link TEXT DEFAULT '/catalogo',
  image_url TEXT,
  "order" INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS promotions (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  original_price DECIMAL(10,2),
  sale_price DECIMAL(10,2),
  cta_link TEXT DEFAULT '/catalogo',
  active BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'Cliente',
  avatar_url TEXT,
  text TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS benefits (
  id SERIAL PRIMARY KEY,
  icon TEXT,
  title TEXT NOT NULL,
  description TEXT,
  "order" INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT,
  image_url TEXT,
  "order" INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS buying_steps (
  id SERIAL PRIMARY KEY,
  icon TEXT,
  title TEXT NOT NULL,
  description TEXT,
  color_class TEXT DEFAULT 'bg-pink-400',
  "order" INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS gallery_images (
  id SERIAL PRIMARY KEY,
  image_url TEXT,
  alt_text TEXT,
  "order" INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS company_settings (
  id SERIAL PRIMARY KEY,
  phone TEXT,
  whatsapp TEXT,
  email TEXT,
  address TEXT,
  schedule_mon_sat TEXT,
  instagram_url TEXT,
  facebook_url TEXT,
  tiktok_url TEXT,
  map_iframe_url TEXT
);

CREATE TABLE IF NOT EXISTS homepage_stats (
  id SERIAL PRIMARY KEY,
  total_orders INTEGER DEFAULT 0,
  total_customers INTEGER DEFAULT 0,
  total_products INTEGER DEFAULT 0
);

INSERT INTO company_settings (id, phone, whatsapp, email, address, schedule_mon_sat)
VALUES (1, '900 123 456', '900123456', 'info@floreriarosmery.com', 'Av. Principal 123', 'Lun-Sáb: 9:00 AM - 8:00 PM')
ON CONFLICT (id) DO NOTHING;

INSERT INTO homepage_stats (id, total_orders, total_customers, total_products)
VALUES (1, 150, 500, 80)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE orders ADD COLUMN IF NOT EXISTS request_id UUID;
CREATE UNIQUE INDEX IF NOT EXISTS orders_user_request ON orders(user_id, request_id);
CREATE TABLE IF NOT EXISTS order_vouchers (
  order_id INTEGER PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  mime_type TEXT NOT NULL,
  contents BYTEA NOT NULL
);

CREATE TABLE IF NOT EXISTS event_quotes (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  email VARCHAR(255),
  event_type VARCHAR(100) NOT NULL,
  event_date DATE,
  details TEXT,
  status VARCHAR(50) DEFAULT 'Pendiente',
  created_at TIMESTAMP DEFAULT NOW()
);
COMMIT;
