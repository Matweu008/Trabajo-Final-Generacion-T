# Plan técnico – EntregaFácil

## Arquitectura
```
frontend (React + Vite)  --/api-->  backend (Express)
                                      routes -> controllers -> services -> repositories -> SQLite
```
- **Controller:** recibe la petición HTTP y arma la respuesta. No tiene reglas de negocio.
- **Service:** validaciones, cálculo de urgencia y resumen. No conoce HTTP ni SQL.
- **Repository:** único lugar con SQL.
- **Reloj:** el servicio pide la hora a un `Reloj`; en los tests se usa `RelojFijo`, que se puede fijar y adelantar.

## API
| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| GET | /api/tareas | Lista. Filtros: `q`, `materia`, `estado`, `tipo`, `prioridad`, `orden` (fecha o prioridad) | 200, 400 |
| POST | /api/tareas | Crea una tarea | 201, 400 |
| GET | /api/tareas/:id | Detalle | 200, 404 |
| PUT | /api/tareas/:id | Actualiza los campos enviados | 200, 400, 404 |
| DELETE | /api/tareas/:id | Elimina | 204, 404 |
| GET | /api/tareas/resumen | Pendientes, vencidas y completadas | 200 |
| GET | /api/tareas/materias | Materias cargadas, para el filtro | 200 |
| GET | /api/salud | Chequeo de que el servidor responde | 200 |

Los errores devuelven `{ "error": "...", "detalles": ["..."] }`.

## Base de datos
Tabla `tareas` creada por `backend/migrations/001_crear_tareas.sql`, con restricciones CHECK que repiten las reglas importantes. La tabla `migraciones` registra qué archivos ya se aplicaron.

## Frontend
`App` → `Resumen`, `Filtros`, `TarjetaTarea`, `FormularioTarea`. Todo el estado de la pantalla vive en el hook `useTareas`; las llamadas al servidor están aisladas en `api/tareasApi.js`.

## Estrategia de pruebas
Tests con el runner de Node (`node --test`): reglas del servicio (casos correctos, inválidos y límite), urgencia con Reloj controlado, API real y migraciones.
