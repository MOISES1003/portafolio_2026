# SPEC-002: Migración de Storage a Vercel Blob y Eliminación Total de Supabase

- **Estado:** Implementado
- **Fecha:** 2026-12-02
- **Autor:** Antigravity
- **Referencias:** `AGENTE.md`, `specs/001-auth-neon-views-dashboard.md`

---

## 1. Contexto y Objetivo
Aunque la base de datos y la autenticación ya habían sido migradas a Neon + Prisma (`SPEC-001`), `features/storage/` seguía importando `@supabase/ssr` (`lib/supabase/browser.ts`), provocando errores `TypeError: Failed to fetch` en el navegador al intentar comunicarse con el proyecto Supabase inexistente (`fpsyluoznepvtqpwynvy.supabase.co`).

Esta especificación elimina por completo las dependencias y restos de Supabase en el proyecto y migra la subida pública de logos e imágenes a **Vercel Blob** (`@vercel/blob`) mediante un endpoint autenticado en servidor.

## 2. Alcance
### Incluye (In-Scope)
- [x] Desinstalar `@supabase/ssr` y `@supabase/supabase-js` e instalar `@vercel/blob`.
- [x] Reemplazar `features/storage/repositories/storage.repository.ts` y `features/storage/services/storage.service.ts` para subir imágenes públicas a Vercel Blob (`put(..., { access: "public" })`).
- [x] Crear el endpoint protegido `POST /api/storage/upload` con `requireApiSession()` y validación de archivo (tipo imagen y tamaño).
- [x] Crear cliente API `features/storage/api/api.ts` y actualizar `features/storage/index.ts` para exponer solo la capa cliente al navegador.
- [x] Actualizar `useUploadImgCompanies` y `useUploadImgTechnology` para usar `@/features/storage` con manejo de errores y estado de carga.
- [x] Eliminar `lib/supabase/`, `KEY_SB_TOKEN_SUPABASE_COOKIES`, variables `NEXT_PUBLIC_SUPABASE_*` en `.env` y menciones obsoletas en `AGENTE.md` y `specs/_TEMPLATE.md`.
- [x] Permitir `*.public.blob.vercel-storage.com` en `next.config.ts` (`images.remotePatterns`).

### No incluye (Out-of-Scope)
- Eliminación automática de blobs antiguos al reemplazar un logo.
- Eliminación del archivo histórico `backup_supabase.dump` en raíz.

## 3. Impacto en Arquitectura y Capas (`AGENTE.md`)
- **Feature (`features/storage/`):**
  - `repositories/storage.repository.ts`: acceso servidor a `@vercel/blob` (`put`).
  - `services/storage.service.ts`: validación de imagen y delegación al repositorio.
  - `api/api.ts` y `api/index.ts`: cliente HTTP `uploadImage(file)` hacia `/api/storage/upload`.
  - `index.ts`: exporta únicamente `./api` (seguro para cliente).
- **API Routes (`app/api/storage/upload/route.ts`):**
  - `POST`: protegido con `requireApiSession()`, recibe `multipart/form-data` con campo `file`, responde usando `successResponse` / `errorResponse`.
- **Hooks y UI:**
  - `features/companies/hooks/useUploadImgCompanies.ts`
  - `features/technology/hooks/useUploadImgTechnology.ts`
  - `app/SplashLoader.tsx`, `components/TimeMachineModal.tsx`
- **Variables de entorno (`.env`):**
  - Eliminar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - Documentar `BLOB_READ_WRITE_TOKEN` (solo servidor).

## 4. Riesgos y Compatibilidad
- [x] No rompe `InnerQueries` en `app/ClientRootLayout.tsx`.
- [x] Mantiene intacta la configuración de Prisma + Turbopack en `next.config.ts`.
- [x] Protege `/api/storage/upload` con `requireApiSession()`.

## 5. Criterios de Aceptación y Verificación
- [x] Ninguna referencia funcional a `@supabase/*` o `lib/supabase` en el código fuente.
- [x] `npx tsc --noEmit` sin errores.
- [ ] `npm run lint` sin errores (pendiente por deuda existente en archivos generados de Prisma y reglas React actuales).
- [x] `npm run build` exitoso.
