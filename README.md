# EntregaFácil

Organizador de entregas y exámenes para estudiantes de secundaria técnica. Muestra en una sola pantalla qué hay que entregar y qué es urgente (vencido, vence hoy, vence mañana).

Trabajo práctico final de **Generación T**, hecho con desarrollo guiado por la spec.

**Alumno:** Mateo Flores

## Qué hace
Crear, editar y eliminar tareas · marcar como completada · buscar por texto · filtrar por materia, estado, tipo y prioridad · ordenar por fecha o prioridad · resaltar urgencias · resumen de pendientes, vencidas y completadas · favoritas · los datos quedan guardados.

## Cómo está armado
```
EntregaFácil
├── backend/    API con Express + SQLite (capas Controller → Service → Repository)
├── frontend/   Interfaz con React + Vite
├── docs/       spec.md (qué), plan.md (cómo), tareas.md (pasos)
├── AGENTS.md   reglas para agentes de IA
└── .cursor/rules/
```

## Cómo correrlo
Hace falta tener **Node.js 18 o superior**.

```bash
# 1. Instalar las dependencias de backend y frontend
npm run instalar

# 2. Copiar la configuración (se puede dejar tal cual)
cp backend/.env.example backend/.env

# 3. Prender el backend (terminal 1) → http://localhost:3001
npm run backend

# 4. Prender el frontend (terminal 2) → http://localhost:5173
npm run frontend
```
En Windows, para el paso 2 usá `copy backend\.env.example backend\.env`.

La base de datos se crea sola en `backend/data/` y las migraciones se aplican al arrancar el backend.

## Tests
```bash
npm test
```
Corre los tests del backend: reglas de negocio (casos correctos, inválidos y límite), urgencia con un Reloj controlado, la API completa y las migraciones.

## API
Está documentada en [`docs/plan.md`](docs/plan.md).

## Decisiones de diseño
- **Materia como texto libre**, no como tabla aparte: cargar una tarea tiene que ser rápido.
- **Reloj inyectable**: el servicio no usa la hora del sistema directamente, así se prueban las fechas sin esperar días.
- **Migraciones SQL versionadas** en lugar de crear tablas a mano.
- **Validación doble**: en el formulario (para avisar rápido) y en el servidor (para que nada inválido entre).
