# SPEC-001: Autenticación propia en Neon, Registro de Vistas, Footer y Dashboard Admin

- **Estado:** Implementado
- **Fecha:** 2026-12-02
- **Autor:** Antigravity
- **Referencias:** `AGENTE.md`

---

## 1. Contexto y Objetivo
El proyecto migró su base de datos a PostgreSQL en Neon (`neondb`), pero el módulo de autenticación seguía apuntando a Supabase Auth sin tabla de usuarios propia en Prisma, las rutas `/api/*` mutadoras no validaban sesión, y `/admin` compartía el layout público (`Header`, `TimeMachineButton`, `SplashLoader`).

Esta especificación implementa:
1. Autenticación propia basada en tabla `User` en PostgreSQL/Neon con contraseñas hasheadas (`scrypt`) y sesión en cookie HTTP-only firmada (`HMAC-SHA256`, compatible con Edge Middleware).
2. Registro de visitas (`PageView`) en rutas públicas (`/`, `/experience`, `/contact`) diferenciando vistas totales y visitantes únicos sin almacenar datos personales.
3. Separación de shell público vs `/admin` y `/login`, agregando un `Footer` en el portafolio público con acceso discreto a `/login`.
4. Sidebar administrativo actualizado y Dashboard (`/admin`) con filtro por rango de fechas, KPIs, gráfico diario y desglose por ruta.
5. CRUD de usuarios administrativos (`/admin/users`) y protección de endpoints privados.

## 2. Alcance
### Incluye (In-Scope)
- [x] Modelos Prisma `User` y `PageView` + migración en Neon.
- [ ] Hashing `scrypt` + tokens de sesión HMAC-SHA256 compatibles con Edge (`middleware.ts`) y Node.js.
- [ ] Endpoints `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/setup` (solo si hay 0 usuarios) y compatibilidad `/api/logout`.
- [ ] CRUD de usuarios (`/api/users`, `/api/users/[id]`, `features/users/`, `/admin/users`).
- [ ] Endpoint `/api/views` (`POST` público para registrar vista, `GET` protegido con filtro `from`/`to` para analítica) y tracker cliente `PageViewTracker`.
- [ ] Protección con sesión (`requireApiSession`) en `POST`/`PUT`/`DELETE` de `projects`, `companies`, `technology` y `projectTechnology`.
- [ ] `Footer` público con enlace discreto a `/login` y aislamiento del chrome público en `/admin` y `/login` dentro de `ClientRootLayout.tsx`.
- [ ] `Sidebar` con Dashboard, Proyectos, Empresas, Tecnologías, Usuarios y Ver Web.
- [ ] Dashboard `/admin` con rango de fechas, KPIs y gráfico interactivo.

### No incluye (Out-of-Scope)
- Migración de Supabase Storage (`features/storage/`) a Vercel Blob.
- Envío real de correos en `/contact`.

## 3. Impacto en Arquitectura y Capas (`AGENTE.md`)
- **Base de datos (`prisma/schema.prisma`):**
  - Nuevo modelo `User` (`id`, `name`, `email` único, `passwordHash`, `role`, `active`, `createdAt`, `updatedAt`).
  - Nuevo modelo `PageView` (`id`, `path`, `visitorId`, `referrer`, `userAgent`, `createdAt`, índices por `createdAt`, `[path, createdAt]`, `[visitorId, createdAt]`).
- **Infraestructura Auth (`lib/auth/`):**
  - `password.ts`, `session.ts`, `requireSession.ts`.
- **Features (`features/`):**
  - Actualización de `features/auth/` y `features/login/`.
  - Nuevo `features/users/` (`types`, `schemas`, `repositories`, `services`, `api`, `hooks`, `components`).
  - Nuevo `features/views/` (`types`, `schemas`, `repositories`, `services`, `api`, `hooks`, `components`).
- **API Routes (`app/api/`):**
  - `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/setup`, `/api/logout`.
  - `/api/users`, `/api/users/[id]`.
  - `/api/views`.
  - Protección de sesión en `projects`, `companies`, `technology`, `projectTechnology`.
- **UI / Páginas (`app/` y `components/`):**
  - `components/Footer.tsx`, `components/PageViewTracker.tsx`, `app/ClientRootLayout.tsx`.
  - `components/admin/Sidebar.tsx`, `app/admin/page.tsx`, `app/admin/users/page.tsx`, `app/login/page.tsx`.
- **Variables de entorno:**
  - `AUTH_SECRET` (opcional en desarrollo con fallback seguro solo en dev; recomendada en `.env` y producción).

## 4. Riesgos y Compatibilidad
- [ ] Mantener precarga de `useQueryProjects` y `useQueryCompanies` para rutas públicas y `/admin`.
- [ ] Mantener compatibilidad Edge en `middleware.ts` usando Web Crypto (`crypto.subtle`) en lugar de `node:crypto`.
- [ ] Evitar doble conteo de vistas en React StrictMode (`reactStrictMode: true`).

## 5. Criterios de Aceptación y Verificación
- [ ] Login funcional contra tabla `User` en Neon (incluyendo creación del primer admin desde `/login` cuando hay 0 usuarios).
- [ ] `/admin` y sus subrutas inaccesibles sin cookie de sesión válida; APIs mutadoras responden `401` sin sesión.
- [ ] Visitas públicas registradas en `PageView` y visualizadas en `/admin` filtrables por rango de fechas.
- [ ] `npx tsc --noEmit`, `npm run lint` y `npm run build` exitosos.
