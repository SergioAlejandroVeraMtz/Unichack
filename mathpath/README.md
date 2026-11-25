# MathPath (aplicación)

Aplicación web del tutor adaptativo de matemáticas. Para la descripción general del proyecto, consulta el [README del repositorio](../README.md).

## Requisitos

- Node.js 18 o superior
- npm

## Instalación

```bash
cp .env.example .env.local
npm install
npm run dev
```

Después de llenar `.env.local` con tus claves, abre `http://localhost:3000` (o el puerto que indique la terminal).

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Ejecuta la compilación de producción |
| `npm run lint` | Revisión de código con ESLint |

## Variables de entorno

Las variables se definen en `.env.local` a partir de `.env.example`. Nunca las incluyas en el repositorio.

## Notas para el desarrollo

- Las rutas de API viven en `app/api/`.
- La lógica de inteligencia artificial está en `lib/ai/`.
- El esquema de la base de datos está en `supabase/schema.sql`.
