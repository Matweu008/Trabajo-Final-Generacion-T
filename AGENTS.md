# AGENTS.md – EntregaFácil

Guía para agentes de IA que trabajen en este repositorio.

## Antes de empezar
1. Leé `docs/spec.md` (qué se construye) y `docs/plan.md` (cómo).
2. Si la spec no dice qué hacer en un caso, **no inventes**: dejalo como pregunta para el usuario y, si hace falta, actualizá primero la spec y después el plan.

## Flujo de trabajo
Spec → plan → tareas (`docs/tareas.md`) → implementar. Trabajá de a una tarea por vez.

## Stack
- Backend: Node.js (ESM), Express, SQLite con `better-sqlite3`. Carpeta `backend/`.
- Frontend: React 18 + Vite, JavaScript, CSS plano. Carpeta `frontend/`.

## Comandos
- Instalar: `npm run instalar` (desde la raíz)
- Backend en desarrollo: `npm run backend` (puerto 3001)
- Frontend en desarrollo: `npm run frontend` (puerto 5173)
- Tests: `npm test`
- Build del frontend: `npm run build`

## Reglas de arquitectura
- El backend se organiza en capas: routes → controller → service → repository. El SQL va **solo** en el repository; las reglas de negocio **solo** en el service.
- Nunca uses `new Date()` en el service: pedí la hora al `Reloj` inyectado.
- Los cambios en la base van como una migración nueva en `backend/migrations/` (`002_...sql`). No edites migraciones ya aplicadas.
- Respondé con el código HTTP correcto: 400 datos inválidos, 404 no existe, 201 creado, 204 eliminado.
- En el frontend, las llamadas al servidor van solo en `src/api/` y el estado de la pantalla en `src/hooks/`.

## Estilo
- Nombres de variables, funciones y textos de la interfaz en español rioplatense.
- Componentes chicos, con una sola responsabilidad. Comentarios solo donde la lógica no sea obvia.
- No agregues librerías sin consultar.

## Antes de dar algo por terminado
- Corré `npm test` y que pase todo.
- Toda regla nueva lleva tests: un caso correcto, uno inválido y uno límite.

## Nunca
- Subir `.env`, `node_modules/` ni `dist/`.
- Poner contraseñas o claves en el código.
