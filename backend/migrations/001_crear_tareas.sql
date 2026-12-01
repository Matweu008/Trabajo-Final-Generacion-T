CREATE TABLE tareas (
  id             TEXT PRIMARY KEY,
  titulo         TEXT NOT NULL CHECK (length(titulo) BETWEEN 1 AND 80),
  descripcion    TEXT NOT NULL DEFAULT '' CHECK (length(descripcion) <= 500),
  materia        TEXT NOT NULL CHECK (length(materia) >= 1),
  tipo           TEXT NOT NULL DEFAULT 'TP'
                 CHECK (tipo IN ('TP', 'Examen', 'Carpeta', 'Recuperatorio', 'Otro')),
  fecha_entrega  TEXT NOT NULL,
  prioridad      TEXT NOT NULL DEFAULT 'Media' CHECK (prioridad IN ('Baja', 'Media', 'Alta')),
  estado         TEXT NOT NULL DEFAULT 'Pendiente'
                 CHECK (estado IN ('Pendiente', 'En progreso', 'Completada')),
  fecha_creacion TEXT NOT NULL,
  favorita       INTEGER NOT NULL DEFAULT 0 CHECK (favorita IN (0, 1))
);

CREATE INDEX idx_tareas_fecha_entrega ON tareas (fecha_entrega);
CREATE INDEX idx_tareas_materia ON tareas (materia);
