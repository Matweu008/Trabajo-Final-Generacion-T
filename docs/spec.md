# SPEC – EntregaFácil

## Objetivo
Aplicación web para registrar, organizar y seguir entregas y exámenes escolares, mostrando claramente qué es urgente.

## Problema
Los estudiantes de secundaria técnica manejan muchas materias a la vez (TPs, carpetas, exámenes, recuperatorios). Las fechas quedan repartidas entre el cuaderno, WhatsApp y la memoria, y es común olvidarse una entrega.

## Usuario
Estudiante de secundaria técnica. Uso individual, sin cuentas ni login.

## Funcionalidades
| # | Funcionalidad |
|---|---|
| F1 | Crear una tarea (TP, examen, carpeta, recuperatorio u otro). |
| F2 | Editar cualquier dato de una tarea. |
| F3 | Eliminar una tarea, con confirmación previa. |
| F4 | Marcar como completada y volver a pendiente. |
| F5 | Buscar por texto en título y descripción. |
| F6 | Filtrar por materia, estado, tipo y prioridad. |
| F7 | Ordenar por fecha de entrega o por prioridad. |
| F8 | Indicador de urgencia: vencida, vence hoy, vence mañana. |
| F9 | Resumen superior: pendientes, vencidas y completadas. |
| F10 | Los datos persisten al cerrar y volver a abrir la app. |
| F11 | Marcar tareas como favoritas. |

## Modelo de datos (tarea)
| Campo | Tipo | Regla |
|---|---|---|
| id | texto | Identificador único, generado por el servidor. |
| titulo | texto | Obligatorio, 1 a 80 caracteres. |
| descripcion | texto | Opcional, hasta 500 caracteres. |
| materia | texto | Obligatoria, texto libre (ej.: Redes). |
| tipo | opción | TP, Examen, Carpeta, Recuperatorio, Otro. Por defecto TP. |
| fechaEntrega | fecha | Obligatoria, formato AAAA-MM-DD y fecha real. |
| prioridad | opción | Baja, Media, Alta. Por defecto Media. |
| estado | opción | Pendiente, En progreso, Completada. Por defecto Pendiente. |
| fechaCreacion | fecha/hora | La asigna el servidor al crear. |
| favorita | booleano | Por defecto falso. |

## Reglas de negocio
- **R1** Los campos obligatorios son título, materia y fecha de entrega.
- **R2** Se respetan los largos máximos (80 y 500) y las opciones válidas de tipo, prioridad y estado.
- **R3** Urgencia, según el día de hoy en la zona horaria de Argentina: antes de hoy es *vencida*, hoy es *hoy*, mañana es *mañana*, el resto es *normal*.
- **R4** Una tarea completada nunca se marca como vencida.
- **R5** La hora la entrega un Reloj propio, para poder probar las reglas de fecha sin esperar días.

## Restricciones
- Backend en Node.js con Express y base SQLite, organizado en capas Controller → Service → Repository.
- Los cambios de la base se hacen con migraciones SQL versionadas.
- Frontend con React + Vite, JavaScript y CSS plano.
- Sin login ni cuentas. Interfaz en español rioplatense, pensada primero para celular.
- Código simple, sin librerías innecesarias.
- Validar en el servidor y también en el formulario.
- Accesible: contraste suficiente, foco visible y botones con texto o etiqueta clara.

## Fuera de alcance
Cuentas de usuario, notificaciones, sincronización entre dispositivos, materias como tabla aparte (se decidió dejarla como texto libre para mantener la carga rápida).
