# SPEC-NNN: [Título corto de la implementación]

- **Estado:** Borrador | Aprobado | En progreso | Implementado
- **Fecha:** YYYY-MM-DD
- **Autor:** [Nombre / Agente]
- **Referencias:** `AGENTE.md`

---

## 1. Contexto y Objetivo
Describe brevemente qué problema resuelve esta implementación o qué funcionalidad nueva agrega, y por qué es necesaria.

## 2. Alcance
### Incluye (In-Scope)
- [ ] Punto 1
- [ ] Punto 2

### No incluye (Out-of-Scope)
- Punto 1

## 3. Impacto en Arquitectura y Capas (`AGENTE.md`)
Indica qué capas del proyecto se crearán o modificarán:

- **Base de datos (`prisma/schema.prisma` / migraciones):**
  - ¿Requiere cambios de esquema o nueva migración?
- **Feature (`features/<modulo>/`):**
  - `types` / `schemas` (Zod)
  - `repositories` (Prisma / Storage / Auth)
  - `services` (reglas de negocio y mapeo DTO)
  - `api` (fetch cliente)
  - `hooks` (`react-query` v3)
  - `components`
- **API Routes (`app/api/`):**
  - Endpoints, métodos HTTP, validación de sesión propia con `requireApiSession()` y validación Zod en servidor.
  - Contrato de respuesta usando `successResponse` / `errorResponse` (`ApiResponse<T>`).
- **Estado global (`store/`):**
  - ¿Modifica o agrega stores de Zustand?
- **UI / Páginas (`app/` y `components/`):**
  - Rutas públicas (`/`, `/experience`, `/contact`) o admin (`/admin/*`, `/login`).
  - Consideraciones de tema oscuro (público) vs claro (admin) y `next.config.ts` (`images.remotePatterns` si aplica).
- **Variables de entorno (`.env`):**
  - Solo listar nombres de nuevas variables requeridas (sin valores).

## 4. Riesgos y Compatibilidad (Checklist contra Sección 9 de `AGENTE.md`)
- [ ] No rompe la precarga global en `app/ClientRootLayout.tsx` (`InnerQueries`).
- [ ] Mantiene la configuración de Prisma + Turbopack en `next.config.ts` y `binaryTargets`.
- [ ] No rompe `useProjectStore` / `useCompaniesStore` ni `react-query` v3.
- [ ] Protege con autenticación y Zod cualquier nuevo endpoint mutador (`POST`/`PUT`/`PATCH`/`DELETE`).

## 5. Plan de Tareas
1. [ ] Tarea 1
2. [ ] Tarea 2
3. [ ] Tarea 3

## 6. Criterios de Aceptación y Verificación
- [ ] Criterio funcional 1
- [ ] Criterio funcional 2
- [ ] `npx tsc --noEmit` sin errores
- [ ] `npm run lint` sin errores
- [ ] `npm run build` exitoso (si aplica cambio de rutas, Prisma o config)
