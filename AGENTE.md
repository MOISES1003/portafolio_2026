# AGENTE.md — Guía de Arquitectura, Reglas y Contexto Técnico (`portafolio_2026`)

> **Propósito:** Este documento es la referencia obligatoria para cualquier agente de IA o desarrollador que trabaje en `portafolio_2026`. El proyecto fue construido originalmente de forma manual; a partir de ahora las nuevas funcionalidades y cambios se trabajarán mediante especificaciones en `specs/`. **Lee este archivo completo antes de modificar código para no romper flujos, contratos ni configuraciones existentes.**

---

## 1. Resumen y Estado Actual del Proyecto

`portafolio_2026` es una aplicación full-stack en **Next.js (App Router)** para el portafolio personal de **Moisés Saucedo Ambicho (MSA COD 117)** con un panel administrativo (`/admin`) para gestionar Proyectos, Empresas, Tecnologías y sus relaciones.

### Estado actual (Snapshot real)
- **Módulos públicos implementados:**
  - `/` (`app/page.tsx`): Perfil (`ProfileSection`), Proyectos destacados (`ProyectosDestacadatos`), Stack tecnológico interactivo con canvas (`StackTechnology` + `TechBubbles`) y sección de contacto (`ContactMe`).
  - `/experience` (`app/experience/page.tsx`): Proyectos agrupados por empresa (`ExperienceSection`).
  - `/contact` (`app/contact/page.tsx`): Formulario de contacto por **WhatsApp** (funcional, abre `wa.me`) y pestaña **Email** (marcada *"En desarrollo"*, solo simulación en cliente con `alert`).
  - `Footer` (`components/Footer.tsx`) con acceso discreto a `/login` y `PageViewTracker` (`components/PageViewTracker.tsx`) que registra visitas públicas (`PageView`) sin datos personales.
  - Modal flotante global `TimeMachineButton` / `TimeMachineModal`: selector visual de versiones del portafolio (2025 vs 2026).
- **Módulos administrativos implementados (`/admin/*`):**
  - `/login` (`app/login/page.tsx`): Inicio de sesión conectado a la tabla `User` en PostgreSQL/Neon (con pantalla de configuración inicial si aún existen `0` usuarios).
  - `/admin` (`app/admin/page.tsx`): Dashboard protegido con `requireSession()` mostrando KPIs, rango de fechas, gráfico diario de visitas y desglose por página (`ViewsDashboard`).
  - `/admin/projects` (`app/admin/projects/page.tsx`): CRUD de proyectos + asignación de tecnologías por proyecto.
  - `/admin/companies` (`app/admin/companies/page.tsx`): Listado, creación, edición y subida de logo de empresas (sin eliminación implementada aún).
  - `/admin/technology` (`app/admin/technology/page.tsx`): Listado, creación, edición y subida de logo de tecnologías (sin eliminación implementada aún).
  - `/admin/users` (`app/admin/users/page.tsx`): CRUD de usuarios administrativos (`features/users/`).
- **Estado de migración de infraestructura:**
  - La base de datos PostgreSQL (incluyendo autenticación propia `User` y analítica `PageView`) corre en **Neon** vía Prisma con `@prisma/adapter-pg` (`DATABASE_URL` y `DIRECT_URL`).
  - **Storage** de imágenes usa **Vercel Blob** con subidas públicas desde `POST /api/storage/upload`; `next.config.ts` permite `*.public.blob.vercel-storage.com`.
- **Carpetas / funcionalidades pendientes o incompletas:**
  - `app/api/user/` está vacía.
  - Envío real de correos en `/contact` no implementado.
  - No existe suite de tests unitarios/E2E configurada en `package.json`.

---

## 2. Stack Tecnológico y Cómo Se Usa

| Área | Tecnología / Versión (`package.json`) | Uso en este proyecto |
|---|---|---|
| Framework | `next` `16.1.6` (App Router + Turbopack) | Rutas en `app/`, Route Handlers en `app/api/` |
| UI Library | `react` `^18.2.0`, `react-dom` `^18.2.0` | Componentes cliente (`"use client"`) y server components |
| Lenguaje | `typescript` `^5` (`strict: true`) | Alias `@/*` apunta a la raíz `./*` (`tsconfig.json`) |
| Estilos | `tailwindcss` `^4.2.2` (`@tailwindcss/postcss`) | `@import "tailwindcss";` y `@theme inline` en `app/globals.css` |
| ORM / BD | `prisma` `^6.19.2`, `@prisma/client` `^6.19.2`, `@prisma/adapter-pg` `^7.3.0`, `pg` `^8.18.0` | PostgreSQL mediante adaptador `PrismaPg` en `lib/prisma.ts` |
| Auth & Storage | Cookie HMAC propia (`AUTH_SECRET`) + `@vercel/blob` `^2.9.0` | Login con email/password y subida pública de logos e imágenes |
| Data Fetching | `react-query` `^3.39.3` | **Ojo:** es v3 (`"react-query"`), **no** `@tanstack/react-query` v4/v5 |
| Estado global | `zustand` `^5.0.12` | Stores en `store/` sincronizados desde `react-query` |
| Formularios | `formik` `^2.4.9` + `zod` `^4.3.6` | Validación manual en `validate` usando `mapZodErrors` (`utils/zodErrors.ts`) |
| Tablas Admin | `ag-grid-community` `^35.0.1`, `ag-grid-react` `^35.0.1` | `DataTable.tsx` con `theme="legacy"` y `ag-theme-alpine` |
| Feedback UI | `sonner` `^2.0.7`, `sweetalert2` `^11.26.18` | `sonner` para toasts; `sweetalert2` vía `utils/alerts.ts` para confirmaciones/alertas |
| Iconos | `lucide-react` `^0.564.0`, `react-icons` `^5.6.0` | `lucide-react` en Admin; `react-icons` en Web pública |

### Comandos del proyecto
- Desarrollo: `npm run dev`
- Build producción: `npm run build`
- Lint: `npm run lint`
- Generar cliente Prisma: `npx prisma generate` (también corre en `postinstall`)
- Migraciones Prisma: `npx prisma migrate dev --name <nombre>`

---

## 3. Estructura de Directorios

```text
portafolio_2026/
├── app/                      # Next.js App Router (páginas, layouts y API routes)
│   ├── admin/                # Panel administrativo (/admin, /projects, /companies, /technology)
│   ├── api/                  # Route Handlers REST (/api/projects, /companies, /technology, /projectTechnology, /logout)
│   ├── contact/              # Página pública de contacto
│   ├── experience/           # Página pública de experiencia por empresa
│   ├── login/                # Login administrativo
│   ├── ClientRootLayout.tsx  # Shell cliente global (QueryClientProvider, Header, SplashLoader, precarga)
│   ├── globals.css           # Variables CSS de tema, @theme inline Tailwind v4 y animaciones
│   └── layout.tsx            # RootLayout server (fuentes Newsreader y Space_Grotesk, metadata)
├── components/               # Componentes UI reutilizables (público + admin)
│   ├── admin/                # Sidebar, DataTable, ContentPage, TitlePage, UI/{Input, Textarea}
│   ├── experience/           # ExperienceSection
│   ├── home/                 # ProfileSection, ProyectosDestacadatos, ProjectCardTop, StackTechnology, TechBubbles, SocialLinks, ContactMe
│   ├── Modal.tsx, FooterModal.tsx, Header.tsx, GridBackground.tsx, TimeMachineButton.tsx, TimeMachineModal.tsx
├── features/                 # Módulos de dominio (Vertical Slices por entidad)
│   ├── auth/                 # Login/Logout (hooks, repository, service, types)
│   ├── companies/            # CRUD Empresas + upload logo
│   ├── login/                # Esquema y tipos del formulario login
│   ├── projects/             # CRUD Proyectos + modal de tecnologías
│   ├── projectTechnology/    # Reemplazo transaccional de tecnologías por proyecto
│   ├── storage/              # Subida pública de imágenes a Vercel Blob
│   └── technology/           # CRUD Tecnologías + upload logo
├── hooks/                    # Hooks globales (useTheme.ts)
├── lib/                      # Clientes e infraestructura (prisma.ts, agGrid.ts, auth/)
├── prisma/                   # schema.prisma y carpeta migrations/
├── public/                   # Assets estáticos (favicon.png, logo.webp)
├── specs/                    # Especificaciones funcionales y técnicas para nuevas implementaciones
├── store/                    # Stores Zustand (useAuthStore, useProjectStore, useCompaniesStore)
├── utils/                    # Helpers transversales (apiResponse, alerts, alertMessages, constants, erros, images, zodErrors)
├── globalTypes.d.ts          # Tipos globales compartidos (ApiResponse, AppError, HttpStatus, GetsParams)
├── middleware.ts             # Protección de rutas /admin/* vía cookie propia
├── next.config.ts            # Config Next + Turbopack alias para Prisma + remotePatterns de imágenes
└── prisma.config.ts          # Configuración Prisma CLI (schema, migrations, DIRECT_URL)
```

---

## 4. Arquitectura y Flujo de Datos por Capas

El proyecto sigue una **arquitectura por features (`features/<modulo>/`) organizada en capas**. Toda nueva entidad o módulo debe respetar esta estructura y sus barrel exports (`index.ts`):

```text
UI / Page (app/ o components/)
   │
   ▼  usa hooks de React Query y stores de Zustand
Hooks (features/<modulo>/hooks/)
   │  - useQuery*: consulta API y sincroniza Zustand (en projects/companies)
   │  - useInsert*/useUpdated*/useDelete*: pide confirmación con showConfirm(),
   │    ejecuta fetch, actualiza store o invalida query y muestra toast.
   ▼
Client API (features/<modulo>/api/api.ts)
   │  - fetch("/api/...") consumiendo ApiResponse<T>
   ▼
Route Handlers (app/api/<recurso>/route.ts y [id]/route.ts)
   │  - Parsea body/params, llama al Service, responde con successResponse() / errorResponse()
   ▼
Services (features/<modulo>/services/)
   │  - Reglas de negocio, valores por defecto, transformación Prisma -> DTO de UI
   ▼
Repositories (features/<modulo>/repositories/)
   │  - Clases con acceso directo a Prisma (`@/lib/prisma`) o Vercel Blob (`@vercel/blob`)
   ▼
PostgreSQL (Prisma) / Vercel Blob
```

### Reglas estrictas de esta arquitectura
1. **No llamar a `prisma` desde componentes, hooks o `api/api.ts` cliente.** Prisma solo vive en `repositories/` (servidor).
2. **No importar `prisma` ni módulos servidor de storage en archivos `"use client"`.**
3. **Respetar el contrato `ApiResponse<T>` (`globalTypes.d.ts`):**
   - Todas las respuestas de `app/api/**` deben usar `successResponse({ data, message, status })` o `errorResponse({ status, error, detailError })` de `utils/apiResponse.ts`.
   - Estructura: `{ success: boolean, message?: string, data?: T, error?: string, detailError?: unknown }`.
4. **Normalización de errores:**
   - Usar `normalizeError` de `@/utils/erros` (nótese el nombre exacto del archivo: `erros.ts`, con una sola `r`).
5. **Validación de formularios:**
   - Esquemas en `features/<modulo>/schemas/*.schema.ts` con Zod v4.
   - Tipos inferidos con `z.infer<typeof schema>` en `features/<modulo>/*.types.ts` (o `*.type.ts`).
   - En Formik usar `safeParse` o `parse` + `mapZodErrors` (`utils/zodErrors.ts`).
6. **Barrel exports (`index.ts`) y separación Server/Client:**
   - Cada subcarpeta (`hooks`, `services`, `repositories`, `schemas`, `api`, `components`, `store`, `utils`, `components`) expone sus módulos vía `index.ts`. Mantenerlos actualizados.
   - **Regla de oro en Route Handlers (`app/api/**`):** Importar siempre desde `@/features/<modulo>/services` y `@/features/<modulo>/schemas` (nunca desde el barrel `@/features/<modulo>` si re-exporta `components` o `hooks`), para evitar que Turbopack mezcle hooks o componentes cliente en App Routes de servidor.

---

## 5. Base de Datos y Reglas de Prisma

### Modelos actuales (`prisma/schema.prisma`)
- **`Company`**: `id` (Int autoincrement), `title` (`@unique`), `description`, `imgUrl?`, `createdAt`, `updatedAt`, relación `projects: Project[]`.
- **`Project`**: `id` (Int autoincrement), `title` (`@unique`), `description`, `repoUrl?`, `liveUrl?`, `featured` (Boolean default `false`), `companyId` (FK a `Company`), `createdAt`, `updatedAt`, relación `technologies: ProjectTechnology[]`.
- **`Technology`**: `id` (Int autoincrement), `name` (`@unique`), `logoUrl?`, `nomenclature?`, `createdAt`, `updatedAt`, relación `projects: ProjectTechnology[]`.
- **`ProjectTechnology`**: relación N:M explícita con `@@id([projectId, technologyId])`.
- **`User`**: `id` (Int autoincrement), `name`, `email` (`@unique`), `passwordHash` (`salt:scryptHex`), `role` (default `"ADMIN"`), `active` (Boolean default `true`), `createdAt`, `updatedAt`.
- **`PageView`**: `id` (Int autoincrement), `path`, `visitorId` (UUID anónimo en `localStorage`), `referrer?`, `userAgent?`, `createdAt`, índices por `createdAt`, `[path, createdAt]` y `[visitorId, createdAt]`.

### Reglas críticas de Prisma / Next 16 / Vercel
- `prisma/schema.prisma` tiene `binaryTargets = ["native", "rhel-openssl-3.0.x"]`. **No eliminar** `rhel-openssl-3.0.x` si se despliega en Vercel/Linux.
- `next.config.ts` configura:
  - `turbopack.resolveAlias` para `@prisma/client` y `.prisma/client` -> `./node_modules/.prisma/client`.
  - `serverExternalPackages: ["@prisma/client", "pg"]`.
  **No modificar estas líneas sin validar `npm run build`.**
- `lib/prisma.ts` instancia `PrismaClient` con `PrismaPg({ connectionString: process.env.DATABASE_URL })` y singleton en `globalForPrisma` fuera de producción.
- `prisma.config.ts` usa `env("DIRECT_URL")` para migraciones CLI.
- Nunca modificar archivos ya aplicados dentro de `prisma/migrations/`; todo cambio de esquema genera una nueva migración.
- En `ProjectTechnologyRepository.replaceProjectTechnologies`, la actualización de tecnologías de un proyecto borra y reinserta relaciones dentro de `prisma.$transaction`.

---

## 6. Autenticación, Middleware y Seguridad

- **Flujo de login y setup inicial:**
  - `app/login/page.tsx` consulta `GET /api/auth/setup`; si no existen usuarios (`User.count() === 0`) permite crear el administrador inicial (`POST /api/auth/setup`).
  - Con usuarios existentes, `useLogin()` (`features/auth/hooks/useLogin.ts`) envía credenciales a `POST /api/auth/login`, verifica la contraseña con `scrypt` (`lib/auth/password.ts`) contra `prisma.user`, emite cookie HTTP-only `msa_session` firmada con HMAC-SHA256 (`lib/auth/session.ts`) y guarda el perfil básico en `useAuthStore` (`sessionStorage`).
  - Logout vía `POST /api/auth/logout` (y alias `POST /api/logout`) limpia `msa_session` y resetea `useAuthStore`.
- **Protección de rutas UI y API:**
  - `middleware.ts` intercepta `["/admin", "/admin/:path*", "/login"]` usando `verifySessionToken` (`crypto.subtle`, compatible con Edge Runtime).
  - Server Components en `/admin` usan `requireSession()` (`lib/auth/requireSession.ts`), que además valida que el usuario siga activo en Neon.
  - Route Handlers privados (`POST/PUT/DELETE` de `projects`, `companies`, `technology`, `projectTechnology`, `GET/POST/PUT/DELETE` de `users` y `GET /api/views`) validan sesión con `requireApiSession()` y validan payloads con Zod (`safeParse`).
  - **Regla obligatoria para toda nueva ruta API mutadora o privada:** usar `requireApiSession()` y validar el body con Zod en servidor.

---

## 7. Reglas de UI, Estilos y Layout Global

### A. Comportamiento crítico de `app/ClientRootLayout.tsx`
`ClientRootLayout` separa las rutas públicas de `/admin` y `/login`:
1. Envuelve toda la app con `<QueryClientProvider>` + `<Providers>`.
2. `<InnerQueries>` sigue ejecutando `useQueryProjects()` y `useQueryCompanies()` para mantener `useProjectStore` y `useCompaniesStore` poblados en toda la app.
3. En rutas `/admin/*` y `/login*` **no** renderiza `Header`, `Footer`, `GridBackground`, `TimeMachineButton` ni bloquea con `SplashLoader`.
4. En rutas públicas (`/`, `/experience`, `/contact`) renderiza `PageViewTracker`, `GridBackground`, `Header`, `main`, `Footer` (con acceso discreto a `/login`), `TimeMachineButton` y `Toaster`.

> **Advertencia importante:** Componentes como `ProyectosDestacadatos`, `ExperienceSection`, `app/admin/projects/page.tsx` y `app/admin/companies/page.tsx` **no ejecutan `useQueryProjects()` ni `useQueryCompanies()` directamente**, sino que leen `projects` y `companies` desde `useProjectStore` / `useCompaniesStore`, asumiendo que `InnerQueries` en `ClientRootLayout` ya los pobló. No cambies ni elimines `InnerQueries` sin actualizar todos esos consumidores.

### B. Tema y estilos (`app/globals.css`)
- **Sitio público:** Estética oscura ciber/editorial:
  - `--background: #131313`, `--headerColor: #0c0c0c`, `--primaryColorText: #22d2ec`, `--secondaryColorText: #545454`, `--thirdColorText: #889494`, `--text: #ffffff`.
  - Tokens Tailwind v4 en `@theme inline`: `bg-background`, `bg-header`, `text-primary`, `text-secondary`, `text-third`, `text-textbase`, `font-headline` (`Newsreader`), `font-body` / `font-sans` (`Space_Grotesk`).
  - Clases utilitarias personalizadas en `globals.css`: `.animate-fade-slide`, `.delay-100`..`delay-400`, `.cursor-blink`, `.dot-pulse`, `.line-sweep`.
  - Existe soporte parcial para `[data-theme="light"]` vía `hooks/useTheme.ts`, pero actualmente no está montado en `Header`.
- **Panel Admin y Login:** Usan fondo claro (`bg-white`), `Sidebar` oscuro (`bg-zinc-900`), `Modal` en portal sobre `document.body`, `Input`/`Textarea` en `components/admin/UI/` y `DataTable` con AG Grid (`ag-theme-alpine`, `theme="legacy"`).
- **Imágenes (`next/image`):**
  - Todo nuevo dominio externo de imágenes (Vercel Blob o CDN) debe añadirse en `images.remotePatterns` dentro de `next.config.ts`.
  - En formularios de logo (`CompanyLogoForm`, `TechnologyLogoForm`) las imágenes se redimensionan en cliente a `200x200` con `resizeImage()` (`utils/images.ts`) antes de subirlas.

### C. Alertas y Mensajes
- Confirmaciones destructivas o de escritura: `showConfirm()` de `utils/alerts.ts` (SweetAlert2).
- Textos centralizados: `alertMessages` en `utils/alertMessages.ts`.
- Notificaciones no bloqueantes: `toast.success()` / `toast.error()` de `sonner`.

---

## 8. Variables de Entorno

Nombres definidos en `.env` (nunca documentar ni commitear valores reales):
- `DATABASE_URL` — Cadena de conexión PostgreSQL usada en runtime por `lib/prisma.ts` (`@prisma/adapter-pg`).
- `DIRECT_URL` — Cadena de conexión directa PostgreSQL usada por `prisma.config.ts` / Prisma CLI para migraciones.
- `AUTH_SECRET` — Clave secreta HMAC-SHA256 para firmar/verificar la cookie `msa_session` (`lib/auth/session.ts`). Recomendado definirla explícitamente en `.env` y en producción (Vercel).
- `BLOB_READ_WRITE_TOKEN` — Token servidor para permitir subidas a Vercel Blob. No exponer mediante variables `NEXT_PUBLIC_*`.

---

## 9. Deuda Técnica y Puntos Frágiles Conocidos (¡No romper!)

Al tocar código existente, ten presentes estas particularidades reales del proyecto actual:

1. **Doble `QueryClientProvider`:** `app/ClientRootLayout.tsx` y `components/Providers.tsx` crean dos instancias distintas de `QueryClient`. Si un componente invalida queries (`client.invalidateQueries(...)`), usa el `QueryClient` más cercano (`Providers`). No mezcles instancias ni rompas `InnerQueries` (que usa el `QueryClient` exterior de `ClientRootLayout.tsx`).
2. **`useUpdatedProject` en Companies:** `features/companies/hooks/useUpdatedCompanies.ts` exporta la función con el nombre `useUpdatedProject` (usada así en `app/admin/companies/page.tsx`). No renombrar sin actualizar su importación.
3. **`logoutUseCae` en Auth:** En `features/auth/services/auth.service.ts`, `export const logoutUseCae = ()=> repository.logout` tiene un typo en el nombre y devuelve la referencia a `repository.logout` sin invocarla (`()`). Si tocas logout, corrígelo integralmente (`logout()` + store `logout()`).
4. **Respuesta de `deleteProject`:** En `features/projects/api/api.ts`, `deleteProject` retorna `res.json()` (que es `{ success, message, data: IProject }`), mientras `useDeleteProject.ts` accede a `data.id` en `onSuccess(data)`. Si tocas el DELETE de proyectos, alinea el retorno con `responseData.data` igual que `insertProject` y `updateProject`.
5. **Constantes hardcodeadas (`utils/constants.ts`):**
   - `ID_TECNOLOGY_NO_STACK = [14, 12, 13, 23, 18, 21, 19, 20, 8]` filtra tecnologías que no deben aparecer en `StackTechnology` (el grafo visual de la home).
   - `STORAGE_FOLDER = "imagenes"` es el prefijo de ruta usado para blobs de Vercel Blob, no un bucket.
6. **Inconsistencias menores en el estado actual:**
   - En `app/admin/projects/page.tsx`, `useProjectStore` y `useQueryProjects` no se refetches automáticamente en `useInsertProject` / `useUpdatedProject` (actualizan el store manualmente), por lo que al crear un proyecto desde `ProjectsPage`, el objeto devuelto por Prisma no incluye `company` ni `technologies` poblados hasta recargar.
   - `middleware.ts` tiene `console.log("COOKIES:", ...)` activo.
   - El archivo de errores se llama `utils/erros.ts` (sin una `r`).
   - En `Modal` de `projects/page.tsx` y `companies/page.tsx` el título está fijo como `"Nuevo Proyecto"` / `"Nueva Empresa"` incluso al editar.

---

## 10. Flujo de Trabajo para Nuevas Implementaciones (`specs/`)

A partir de este momento, **toda nueva funcionalidad, migración o refactor relevante debe pasar por `specs/`**:

1. **Crear o leer el Spec:** Crea un archivo en `specs/NNN-titulo-corto.md` (ej. `specs/001-api-auth-validation.md`) usando `specs/_TEMPLATE.md`.
2. **Definir alcance e impacto:** Identifica qué modelos Prisma, APIs, features, stores y UI se ven afectados y si existe algún riesgo con los puntos de la Sección 9.
3. **Implementar respetando las capas:** `schema.prisma` -> `types` -> `schemas` -> `repositories` -> `services` -> `app/api` -> `api.ts` -> `hooks` -> `store` -> `components` / `app/`.
4. **Actualizar documentación si cambia la arquitectura:** Si se completa la migración a Neon/Vercel Blob o se añade testing, actualizar este `AGENTE.md`.
5. **Verificación obligatoria tras implementar:**
   - Ejecutar `npx tsc --noEmit` (o `npm run build`) y `npm run lint`.
   - Probar manualmente las rutas públicas (`/`, `/experience`, `/contact`) y las rutas admin afectadas (`/login`, `/admin/*`).
   - Nunca marcar un spec como completado sin haber verificado que compila sin errores.
