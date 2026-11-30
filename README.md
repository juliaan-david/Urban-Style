# Urban Style - Plataforma E-Commerce de Moda Urbana

[![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Bundler-Vite%206-646C9F?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styles-Tailwind%20CSS%204-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/Database-SQLite3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%26%20Bcrypt-000000?logo=json-web-tokens&logoColor=white)](https://jwt.io/)

Urban Style es una solución integral de comercio electrónico diseñada para la comercialización de prendas de vestir, calzado y accesorios de estilo urbano. El sistema combina una interfaz de usuario reactiva, moderna y accesible con un backend robusto basado en micro-servicios RESTful, control de acceso basado en roles (RBAC) y transacciones atómicas para la gestión de inventario y pedidos.

---

## 🚀 Características Principales

### 🛒 Módulo de Clientes (Frontend Público y Protegido)
- **Catálogo Dinámico**: Navegación por categorías (*Hombre*, *Mujer*, *Calzado*, *Accesorios*), con filtrado en tiempo real y ordenamiento por novedades.
- **Detalle de Producto**: Visualización ampliada con especificaciones, selector de tallas/colores, validación dinámica de existencias e indicador de agotado.
- **Carrito de Compras Reactivo**: Gestión de estado global mediante Context API, persistencia local y sincronización inmediata de cantidades y subtotales.
- **Proceso de Checkout Seguro**: Formulario de envío y facturación protegido por autenticación JWT, con validación de stock antes de procesar la compra y emisión de orden.

### 🛡️ Módulo de Administración y Control de Acceso (RBAC)
- **Ruta Protegida (`/admin`)**: Restricción estricta mediante middleware de backend (`verifyStaff` / `verifyAdmin`) y componente guardián de frontend (`AdminRoute`).
- **Dashboard de Gestión de Inventario**:
  - Creación, edición y eliminación de productos.
  - Bloqueo y desbloqueo de artículos (pausar o reanudar visibilidad en catálogo).
  - Actualización rápida de stock con alertas visuales de agotamiento.
- **Supervisión de Órdenes**: Registro histórico y consulta de pedidos realizados por los clientes.

### ⚙️ Backend y Base de Datos
- **Arquitectura RESTful**: Controladores desacoplados para usuarios, autenticación, productos y órdenes.
- **Seguridad**: Hash de contraseñas con `bcrypt` (10 rondas de salteo) y generación de tokens de sesión con expiración vía `jsonwebtoken`.
- **Transaccionalidad ACID**: Bloqueo y actualización atómica del inventario durante el checkout para evitar ventas fantasma (*overselling*).
- **Base de Datos SQLite**: Esquema relacional optimizado (`usuarios`, `productos`, `categorias`, `pedidos`, `detalle_pedidos`, `carrito`).

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Descripción |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite 6 | SPA reactiva de alto rendimiento |
| **Estilos** | Tailwind CSS 4 + PostCSS | Sistema de diseño utilitario responsivo |
| **Rutas** | React Router DOM 7 | Enrutamiento declarativo y rutas protegidas |
| **Iconografía** | React Icons (HeroIcons / Lucide) | Iconos vectoriales limpios y coherentes |
| **Backend** | Node.js + Express 4 | API REST modular, segura y escalable |
| **Autenticación**| JSON Web Tokens (JWT) + Bcrypt | Sesiones seguras mediante encabezados Bearer |
| **Base de Datos**| SQLite3 (Node SQLite) | Motor relacional local ligero y portátil |
| **Control de Versiones**| Git + GitHub | Gestión de código y flujo de colaboración |

---

## 📂 Estructura del Proyecto

```text
Urban-Style/
├── backend/
│   ├── middleware/
│   │   └── authMiddleware.js      # Verificación de JWT y roles (admin/staff/usuario)
│   ├── routes/
│   │   ├── auth.js                # Registro, login y verificación de credenciales
│   │   ├── orders.js              # Procesamiento de checkout y consulta de pedidos
│   │   ├── products.js            # CRUD completo, filtros y gestión de inventario
│   │   └── users.js               # Perfil y administración de usuarios
│   ├── config.js                  # Parámetros de entorno y firma JWT
│   ├── db.js                      # Conexión persistente a SQLite
│   ├── migrate_and_seed_admin.js  # Script de inicialización de roles y datos demo
│   ├── server.js                  # Entrada principal del servidor Express
│   └── package.json
├── database/
│   ├── schema.sql                 # Definición DDL de tablas y restricciones
│   └── urban_style.db             # Base de datos SQLite activa
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminRoute.jsx     # Guardia de ruta para perfiles administrativos
│   │   │   ├── Layout.jsx         # Header, navegación y footer general
│   │   │   ├── Navbar.jsx         # Barra de navegación interactiva con badge de carrito
│   │   │   └── PrivateRoute.jsx   # Guardia de ruta para clientes autenticados
│   │   ├── context/
│   │   │   ├── AuthContext.jsx    # Estado global de sesión y rol de usuario
│   │   │   └── CartContext.jsx    # Estado global del carrito y cálculo de totales
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx # Panel de control, inventario y productos
│   │   │   ├── Cart.jsx           # Vista del carrito de compras
│   │   │   ├── Checkout.jsx       # Pasarela y confirmación de orden
│   │   │   ├── Hombre.jsx         # Catálogo masculino
│   │   │   ├── Home.jsx           # Portada principal con destacados y banners
│   │   │   ├── Login.jsx          # Inicio de sesión
│   │   │   ├── Mujer.jsx          # Catálogo femenino
│   │   │   ├── ProductDetail.jsx  # Ficha técnica individual del producto
│   │   │   └── Register.jsx       # Registro de nuevos usuarios
│   │   ├── App.jsx                # Definición de rutas y contextos globales
│   │   ├── index.css              # Reglas globales de Tailwind CSS
│   │   └── main.jsx               # Renderizado raíz de React
│   ├── package.json
│   └── vite.config.js
├── img/                           # Capturas y recursos gráficos de documentación
├── .gitignore                     # Exclusión de dependencias, entornos y temporales
└── README.md                      # Documentación oficial del proyecto
```

---

## 💻 Instrucciones de Instalación y Ejecución

### Prerrequisitos
- [Node.js](https://nodejs.org/) v18.0.0 o superior
- [npm](https://www.npmjs.com/) v9.0.0 o superior
- [Git](https://git-scm.com/)

### 1. Clonar el Repositorio
```bash
git clone https://github.com/juliaan-david/Urban-Style.git
cd Urban-Style
```

### 2. Configurar y Ejecutar el Backend
```bash
# Ingresar al directorio del backend
cd backend

# Instalar dependencias
npm install

# (Opcional) Inicializar o verificar las tablas y el usuario administrador de prueba
node migrate_and_seed_admin.js

# Iniciar el servidor en modo desarrollo
npm run dev
```
> El servidor quedará ejecutándose en `http://localhost:5000`.

### 3. Configurar y Ejecutar el Frontend
Abrir una nueva terminal y situarse en la raíz del proyecto:
```bash
# Ingresar al directorio del frontend
cd frontend

# Instalar dependencias
npm install

# Iniciar la aplicación cliente con Vite
npm run dev
```
> La interfaz estará accesible de inmediato en `http://localhost:5173`.

---

## 🔑 Credenciales de Acceso para Pruebas

Para fines de evaluación, revisión académica y pruebas funcionales de los diferentes niveles de acceso:

| Rol | Correo Electrónico | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@ejemplo.com` | `admin123` | Control total, `/admin`, inventario, pedidos |
| **Cliente Estándar** | `usuario@ejemplo.com` | `usuario123` | Catálogo, carrito, checkout de compras |

---

## 🌐 Enlace Oficial al Repositorio

- **Repositorio en GitHub**: [https://github.com/juliaan-david/Urban-Style](https://github.com/juliaan-david/Urban-Style)
- **Rama Principal**: `main`

---

## 🎓 Información Académica

- **Programa de Formación**: Tecnólogo en Análisis y Desarrollo de Software (ADSO)
- **Ficha de Caracterización**: 3186658
- **Centro de Formación**: Centro de la Industria, la Empresa y los Servicios (CIES) - SENA Regional Huila
- **Desarrollador / Aprendiz**: Julián David Rivera Mejía
