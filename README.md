# ![Florería Rosmery — Tienda en línea y gestión de pedidos](docs/floreria-rosmery.webp)

Aplicación web full stack para la gestión y venta de arreglos florales de **Florería Rosmery**. Integra catálogo filtrable, flujo de compra en 3 pasos, cotizaciones de eventos, panel de usuario y portal administrativo con control de roles y persistencia directa en PostgreSQL.

## Recorrido visual

Explora las 21 páginas del sistema en 24 capturas con datos de demostración. Despliega el nombre de una pantalla para verla y haz clic en la imagen para ampliarla.

[Tienda](#tienda) · [Cliente](#cliente) · [Operaciones](#operaciones) · [Administración](#administración)

### Tienda

<details open>
<summary>Inicio</summary>

[![Tienda · Inicio](docs/pantallas/inicio.webp)](docs/pantallas/inicio.webp)

</details>

<details>
<summary>Catálogo y filtros</summary>

[![Tienda · Catálogo y filtros](docs/pantallas/catalogo.webp)](docs/pantallas/catalogo.webp)

</details>

<details>
<summary>Colecciones florales</summary>

[![Tienda · Colecciones florales](docs/pantallas/colecciones.webp)](docs/pantallas/colecciones.webp)

</details>

<details>
<summary>Resultados de búsqueda</summary>

[![Tienda · Resultados de búsqueda](docs/pantallas/buscar.webp)](docs/pantallas/buscar.webp)

</details>

<details>
<summary>Diseño floral para eventos</summary>

[![Tienda · Diseño floral para eventos](docs/pantallas/eventos.webp)](docs/pantallas/eventos.webp)

</details>

<details>
<summary>Quiénes somos</summary>

[![Tienda · Quiénes somos](docs/pantallas/nosotros.webp)](docs/pantallas/nosotros.webp)

</details>

### Cliente

<details>
<summary>Registro de cuenta</summary>

[![Cliente · Registro de cuenta](docs/pantallas/registro.webp)](docs/pantallas/registro.webp)

</details>

<details>
<summary>Inicio de sesión</summary>

[![Cliente · Inicio de sesión](docs/pantallas/acceso.webp)](docs/pantallas/acceso.webp)

</details>

<details>
<summary>Compra · Carrito</summary>

[![Cliente · Compra · Carrito](docs/pantallas/carrito.webp)](docs/pantallas/carrito.webp)

</details>

<details>
<summary>Compra · Datos de entrega</summary>

[![Cliente · Compra · Datos de entrega](docs/pantallas/entrega.webp)](docs/pantallas/entrega.webp)

</details>

<details>
<summary>Compra · Método de pago</summary>

[![Cliente · Compra · Método de pago](docs/pantallas/pago.webp)](docs/pantallas/pago.webp)

</details>

<details>
<summary>Perfil e historial de pedidos</summary>

[![Cliente · Perfil e historial de pedidos](docs/pantallas/perfil.webp)](docs/pantallas/perfil.webp)

</details>

<details>
<summary>Seguimiento de un pedido</summary>

[![Cliente · Seguimiento de un pedido](docs/pantallas/rastreo.webp)](docs/pantallas/rastreo.webp)

</details>

### Operaciones

<details>
<summary>Panel del trabajador</summary>

[![Operaciones · Panel del trabajador](docs/pantallas/trabajador.webp)](docs/pantallas/trabajador.webp)

</details>

<details>
<summary>Gestión de pedidos</summary>

[![Operaciones · Gestión de pedidos](docs/pantallas/pedidos.webp)](docs/pantallas/pedidos.webp)

</details>

<details>
<summary>Catálogo de productos</summary>

[![Operaciones · Catálogo de productos](docs/pantallas/productos.webp)](docs/pantallas/productos.webp)

</details>

<details>
<summary>Cotizaciones de eventos</summary>

[![Operaciones · Cotizaciones de eventos](docs/pantallas/cotizaciones.webp)](docs/pantallas/cotizaciones.webp)

</details>

### Administración

<details>
<summary>Panel de control</summary>

[![Administración · Panel de control](docs/pantallas/panel.webp)](docs/pantallas/panel.webp)

</details>

<details>
<summary>Nuevo producto</summary>

[![Administración · Nuevo producto](docs/pantallas/nuevo.webp)](docs/pantallas/nuevo.webp)

</details>

<details>
<summary>Edición de un producto</summary>

[![Administración · Edición de un producto](docs/pantallas/editar.webp)](docs/pantallas/editar.webp)

</details>

<details>
<summary>Clientes y roles</summary>

[![Administración · Clientes y roles](docs/pantallas/usuarios.webp)](docs/pantallas/usuarios.webp)

</details>

<details>
<summary>Reportes y stock</summary>

[![Administración · Reportes y stock](docs/pantallas/reportes.webp)](docs/pantallas/reportes.webp)

</details>

<details>
<summary>Gestión de contenido</summary>

[![Administración · Gestión de contenido](docs/pantallas/contenido.webp)](docs/pantallas/contenido.webp)

</details>

<details>
<summary>Configuración del sistema</summary>

[![Administración · Configuración del sistema](docs/pantallas/configuracion.webp)](docs/pantallas/configuracion.webp)

</details>

## Stack tecnológico

| Capa | Tecnología | Uso principal |
| :--- | :--- | :--- |
| **Frontend** | Next.js 16 (App Router) + React 19 + TypeScript | Vistas públicas, panel de cliente y portal administrativo |
| **Estilos** | Tailwind CSS v4 + Cormorant Garamond / Plus Jakarta Sans | Sistema visual editorial y diseño responsivo |
| **Backend** | Next.js Route Handlers (`app/api/*`) | API REST, sesiones HTTP-only, transacciones SQL y subida de comprobantes |
| **Base de datos** | PostgreSQL (`pg`) | 16 tablas relacionales (catálogo, pedidos, usuarios, CMS y cotizaciones) |
| **Seguridad** | `bcryptjs` + tokens SHA-256 en cookies `httpOnly` | Autenticación y control de acceso por rol (`user`, `worker`, `admin`) |

## Módulos y roles

| Rol | Rutas disponibles | Permisos principales |
| :--- | :--- | :--- |
| **Público** | `/`, `/catalogo`, `/colecciones`, `/buscar`, `/eventos`, `/nosotros` | Explorar catálogo con filtros combinables, ver ficha en giro 3D, enviar cotizaciones de eventos |
| **Cliente (`user`)** | `/Carrito`, `/perfil`, `/rastreo` | Comprar en 3 pasos (Yape, Plin, BCP, Tarjeta demo, Contra Entrega), ver pedidos y comprobantes, editar nombre y contraseña |
| **Trabajador (`worker`)** | `/admin`, `/admin/pedidos`, `/admin/productos`, `/admin/eventos` | Dashboard operativo, atender pedidos y comprobar vouchers, actualizar stock y gestionar cotizaciones |
| **Administrador (`admin`)** | Todo `/admin/*` (+ `/usuarios`, `/reportes`, `/contenido`, `/config`) | Gestión completa de catálogo, roles de usuarios, reportes/exportación CSV y contenido dinámico del Home |

## Arquitectura del sistema

```mermaid
flowchart LR
    U["Cliente / Staff / Admin (Navegador)"] --> UI["Next.js App Router (Vistas React)"]
    UI --> API["Route Handlers (app/api/*)"]
    API --> AUTH["Autenticacion y Roles (lib/auth.ts)"]
    AUTH --> PG[("PostgreSQL (floreriarosmery)")]
    API --> PG
```

## Flujo de compra y persistencia

```mermaid
sequenceDiagram
    participant C as "Cliente (Carrito)"
    participant API as "API Pedidos (/api/orders)"
    participant DB as "Base de Datos (PostgreSQL)"
    participant AD as "Admin / Trabajador"

    C->>API: POST pedido + direccion + metodo de pago (+ voucher)
    API->>DB: BEGIN transaccion (valida stock y precios)
    DB-->>API: Descuenta stock e inserta orders, order_items y order_vouchers
    API-->>C: 201 Created (#ID de pedido y estado inicial)
    AD->>API: PATCH /api/orders (actualiza estado o cancela)
    API->>DB: Actualiza orders.status (devuelve stock si se cancela)
    DB-->>AD: Confirmacion actualizada
```

## Estructura de carpetas

```text
Floreria-Rosmery-App-Web/
├── app/
│   ├── api/                 # Endpoints REST (session, profile, home, catalog, orders, events, admin/*)
│   ├── admin/               # Portal administrativo y de trabajador (dashboard, pedidos, productos, eventos, usuarios, reportes, contenido, config)
│   ├── Carrito/             # Flujo de compra en 3 pasos y confirmación
│   ├── catalogo/            # Buscador y filtros combinables conectados a PostgreSQL
│   ├── colecciones/         # Colecciones por ocasión, destacados y arreglo de la semana
│   ├── eventos/             # Servicios y formulario de cotización persistido en BD
│   ├── nosotros/            # Historia y pilares de la florería
│   ├── perfil/              # Panel de cliente (pedidos, seguimiento, datos y seguridad)
│   ├── iniciosesion/        # Acceso con retorno automático (?next=)
│   └── registro/            # Registro de nuevos clientes
├── context/                 # Estado global de sesión (AuthContext) y carrito (CartContext)
├── hooks/                   # Caché de productos (useProducts) y animaciones de scroll
├── lib/                     # Conexión PostgreSQL (db.ts), auth.ts, cliente HTTP y opciones de pedido
├── postgres/                # Esquema SQL oficial (schema.sql con 16 tablas)
├── public/img/              # Recursos gráficos y 48 imágenes únicas de productos
└── scripts/                 # Inicialización (setup-db.mjs) y datos demo (seed-demo.mjs)
```

## Instalación y ejecución (PowerShell)

1. **Instalar dependencias:**
```powershell
npm install
```

2. **Configurar variables de entorno:** copia `.env.example` a `.env.local` y coloca tu contraseña de PostgreSQL local:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=floreriarosmery
DB_USER=postgres
DB_PASSWORD=tu_password
JWT_SECRET=floreria-rosmery-local-secret-key
```

3. **Crear la base de datos `floreriarosmery` en PostgreSQL y cargar esquema + datos iniciales:**
```powershell
npm run db:setup
npm run db:seed
```

4. **Ejecutar la aplicación:**
```powershell
# Desarrollo
npm run dev

# Producción (navegación instantánea recomendada para demostraciones)
npm run build
npm run start
```

Abrir [http://localhost:3000](http://localhost:3000).

## Usuarios demo

| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@floreriarosmery.com` | `Admin123!` |
| **Trabajador** | `trabajador@floreriarosmery.com` | `Trabajador123!` |
| **Cliente** | `cliente@floreriarosmery.com` | `Cliente123!` |
