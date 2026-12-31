# 15 — Guía de Instalación

> **Aviso de estado (Fase 0):** Todavía **no** existe `package.json`, código de aplicación ni dependencias instaladas. Los comandos de instalación y ejecución de esta guía corresponden a la **configuración prevista a partir de la Fase 1**, una vez autorizada por el propietario.

---

## 1. Prerrequisitos del entorno

| Herramienta | Versión recomendada | Versión verificada en el entorno actual |
| :--- | :--- | :--- |
| **Node.js** | `>= 22.x` LTS | `v22.23.5` |
| **pnpm** | `>= 10.x` (recomendado `12.x`) | `12.21.0` |
| **Git** | `>= 2.40` | Instalado |
| **Navegador moderno / Chromium** | Reciente (para E2E con Playwright) | `/usr/bin/google-chrome` |

---

## 2. Clonado del repositorio (disponible hoy)

```bash
git clone https://github.com/Eduardo532/Incrementales.git
```

Hoy solo encontrarás la documentación de Fase 0 (`README.md` y `docs/`).

---

## 3. Flujo de scripts previsto (a partir de Fase 1)

Una vez inicializada la Fase 1 (`package.json`, `pnpm-lock.yaml`, Vite 6, Vitest y Playwright), los comandos estándar serán:

```bash
# Instalar dependencias con lockfile estricto
pnpm install --frozen-lockfile

# Servidor local de desarrollo (con HMR)
pnpm dev

# Comprobación de tipos estricta (TypeScript)
pnpm typecheck

# Análisis estático (ESLint 9 + fronteras de módulos) y formato
pnpm lint
pnpm format:check

# Pruebas unitarias y de integración (Vitest + fake-indexeddb)
pnpm test
pnpm test:coverage

# Compilación de producción y vista previa local
pnpm build
pnpm preview

# Pruebas E2E y matriz responsive (Playwright)
pnpm test:e2e
```

---

## 4. Sincronización de la GitHub Wiki (cuando se autorice)

La fuente de verdad en revisiones de código es `docs/wiki/` dentro del repositorio principal. Cuando el propietario autorice publicar en la Wiki pública (`https://github.com/Eduardo532/Incrementales.wiki.git`):

1. Clonar temporalmente el repositorio `Incrementales.wiki.git` en un directorio aparte.
2. Copiar las páginas actualizadas desde `docs/wiki/`, adaptando los enlaces internos si se desea usar la estructura plana nativa de GitHub Wiki (o manteniendo los `.md` relativos verificados).
3. Revisar `git diff` antes de confirmar y publicar.

*(En Fase 0 **no** se ha ejecutado ningún push ni modificación sobre la Wiki remota.)*

---

## 5. Solución de problemas frecuentes (previstos)

- **Error de versión de Node:** usar `nvm` o `fnm` para activar Node 22 LTS.
- **Errores de permisos de Playwright:** ejecutar `pnpm exec playwright install chromium` (o usar el binario de Chrome del sistema según `playwright.config.ts`).
- **Rutas 404 en recarga `/game/:id` al desplegar en hosting estático:** verificar `base` en `vite.config.ts` y la estrategia de fallback documentada en `R-11` ([`00-Auditoria-Repositorio.md`](../audit/00-Auditoria-Repositorio.md)).
