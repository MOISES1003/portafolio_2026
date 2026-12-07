# Especificaciones (`specs/`)

Esta carpeta centraliza las especificaciones técnicas y funcionales de cada nueva implementación, migración o refactor en `portafolio_2026`.

## Reglas de uso

1. **Antes de codificar**, crea un spec a partir de [`_TEMPLATE.md`](./_TEMPLATE.md).
2. **Nomenclatura:** `NNN-nombre-en-kebab-case.md` (por ejemplo: `001-completar-migracion-neon.md`, `002-envio-email-contacto.md`).
3. **Alineación obligatoria:** Todo spec debe respetar la arquitectura por capas, contratos `ApiResponse<T>` y restricciones documentadas en [`../AGENTE.md`](../AGENTE.md).
4. **Estado del spec:** Mantén actualizado el campo `Estado` (`Borrador` | `Aprobado` | `En progreso` | `Implementado` | `Descartado`).

## Índice de Specs

| ID | Título | Estado | Archivo |
|---|---|---|---|
| — | Plantilla base de especificación | Base | [`_TEMPLATE.md`](./_TEMPLATE.md) |
| SPEC-001 | Autenticación propia en Neon, Registro de Vistas, Footer y Dashboard Admin | Implementado | [`001-auth-neon-views-dashboard.md`](./001-auth-neon-views-dashboard.md) |
