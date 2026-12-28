# 🌸 Florería Rosmery - App Web

Aplicación web de comercio electrónico moderna para la **Florería Rosmery**, construida con **Next.js 16**, **TypeScript** y **Tailwind CSS**. Permite a los usuarios explorar un catálogo de arreglos florales, filtrar por categorías y ocasiones, gestionar un carrito de compras y realizar pedidos.

## 🚀 Características Principales

- **Catálogo Interactivo**: Exploración de productos con filtrado por categoría (Aniversario, Bodas, Cumpleaños, etc.) y ocasión.
- **Búsqueda y Filtros Avanzados**: Buscador en tiempo real, ordenamiento por precio/nombre y rango de precios.
- **Carrito de Compras**: Gestión de estado global con `CartContext`, persistencia en `localStorage` y cálculo de totales.
- **Autenticación de Usuarios**: Registro e inicio de sesión con PostgreSQL y sesiones en cookies HTTP-only.
- **Diseño Responsive**: Interfaz moderna y adaptable a dispositivos móviles utilizando Tailwind CSS.
- **Performance**: Uso de Server Components y Suspense de Next.js para una carga rápida.

## 🛠️ Tecnologías Utilizadas

- **Frontend Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Lenguaje**: [TypeScript](https://www.typescriptlang.org/)
- **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Backend / Base de Datos**: PostgreSQL y rutas de servidor de Next.js
- **Iconos**: [React Icons](https://react-icons.github.io/react-icons/)
- **Linting**: ESLint

## 📂 Estructura del Proyecto
```
Floreria-Rosmery-App-Web/
├── app/                  # Rutas y páginas de la aplicación (App Router)
│   ├── catalogo/         # Página de catálogo con filtros y búsqueda
│   ├── carrito/          # Página de resumen de compra
│   ├── API_Plantas.ts    # Datos estáticos de los productos (Mock Data)
│   └── ...               # Componentes de página (Home, Login, etc.)
├── context/              # Contextos de React (Estado Global)
│   ├── AuthContext.tsx   # Manejo de sesión de cliente
│   └── CartContext.tsx   # Lógica del carrito de compras
├── lib/                  # Utilidades y configuraciones
│   └── db.ts             # Conexión de servidor a PostgreSQL
├── public/               # Activos estáticos (Imágenes de productos, logos)
└── ...
```

## 🔧 Instalación y Configuración

Sigue estos pasos para ejecutar el proyecto en tu entorno local:

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/floreria-rosmery-app-web.git
cd floreria-rosmery-app-web
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno (PostgreSQL Local)

Copia `.env.example` a `.env.local` y ajusta tus credenciales de PostgreSQL local:
```env
DB_HOST=localhost
DB_PORT=5433
DB_NAME=floreriarosmery
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=floreria-rosmery-local-secret-key
```

### 4. Iniciar la Base de Datos y el Servidor (desde la raíz del proyecto)

Todos los comandos pueden ejecutarse directamente desde la raíz (`Floreria-Rosmery-App-Web/`):

```powershell
# 1. Iniciar la instancia local de PostgreSQL (puerto 5433)
npm run db:start

# 2. Crear o actualizar las tablas desde postgres/schema.sql
npm run db:setup

# 3. Cargar productos, contenido inicial y usuarios demo
npm run db:seed

# 4. Iniciar la aplicación Next.js
npm run dev
```

*(Para detener la base de datos local: `npm run db:stop`. Si prefieres usar tu servicio de PostgreSQL en el puerto `5432`, cambia `DB_PORT=5432` y `DB_PASSWORD` en `.env.local` y ejecuta solo `npm run db:setup` y `npm run db:seed`).*

### 5. Ver en el navegador

Abre [http://localhost:3000](http://localhost:3000) para ver la aplicación.

## 📦 Scripts Disponibles (desde la raíz)

- `npm run db:start` / `npm run db:stop` / `npm run db:status`: Controla la instancia local de PostgreSQL
- `npm run db:setup`: Aplica el esquema `postgres/schema.sql`
- `npm run db:seed`: Pobla productos, contenido del Home y usuarios demo
- `npm run dev`: Inicia el servidor de desarrollo
- `npm run build`: Compila la aplicación para producción
- `npm run start`: Inicia el servidor de producción
- `npm run lint`: Ejecuta el linter para encontrar errores de código

## 🎨 Personalización

### Productos

La tienda consulta los productos en PostgreSQL. En el panel administrativo, **Configuración → Migrar Productos** incorpora los productos iniciales de `app/API_Plantas.ts`. Las siguientes ejecuciones omiten los nombres existentes. El panel de productos permite editar el catálogo.

El carrito acepta comprobantes JPEG, PNG y WebP de hasta 4 MB para Yape, Plin y transferencia BCP. Al confirmar, el cliente encuentra el número y estado en **Mi perfil**. En **Administración → Pedidos**, el personal puede abrir el comprobante y actualizar el estado.

### Estilos

Los estilos globales están definidos en `app/globals.css` y la configuración de Tailwind permite una fácil personalización de la paleta de colores.

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor, abre un *issue* o envía un *pull request* para mejoras y correcciones.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

---

⚡ Desarrollado con pasión para **Florería Rosmery**
