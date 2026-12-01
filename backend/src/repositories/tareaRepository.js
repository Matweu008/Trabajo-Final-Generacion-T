// Única capa que habla con la base de datos (SQL). No tiene reglas de negocio.

const ORDEN_PRIORIDAD = "CASE prioridad WHEN 'Alta' THEN 0 WHEN 'Media' THEN 1 ELSE 2 END";

function aObjeto(fila) {
  return {
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    materia: fila.materia,
    tipo: fila.tipo,
    fechaEntrega: fila.fecha_entrega,
    prioridad: fila.prioridad,
    estado: fila.estado,
    fechaCreacion: fila.fecha_creacion,
    favorita: fila.favorita === 1,
  };
}

export class TareaRepository {
  constructor(db) {
    this.db = db;
  }

  listar({ q, materia, estado, tipo, prioridad, orden = 'fecha' } = {}) {
    const condiciones = [];
    const params = {};

    if (q) {
      condiciones.push("(titulo LIKE @q ESCAPE '\\' OR descripcion LIKE @q ESCAPE '\\')");
      params.q = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    }
    for (const [campo, valor] of Object.entries({ materia, estado, tipo, prioridad })) {
      if (valor) {
        condiciones.push(`${campo} = @${campo}`);
        params[campo] = valor;
      }
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
    const ordenSql =
      orden === 'prioridad'
        ? `${ORDEN_PRIORIDAD}, fecha_entrega ASC`
        : 'fecha_entrega ASC, titulo ASC';

    return this.db.prepare(`SELECT * FROM tareas ${where} ORDER BY ${ordenSql}`).all(params).map(aObjeto);
  }

  buscarPorId(id) {
    const fila = this.db.prepare('SELECT * FROM tareas WHERE id = ?').get(id);
    return fila ? aObjeto(fila) : null;
  }

  crear(t) {
    this.db
      .prepare(
        `INSERT INTO tareas (id, titulo, descripcion, materia, tipo, fecha_entrega, prioridad, estado, fecha_creacion, favorita)
         VALUES (@id, @titulo, @descripcion, @materia, @tipo, @fechaEntrega, @prioridad, @estado, @fechaCreacion, @favorita)`
      )
      .run({ ...t, favorita: t.favorita ? 1 : 0 });
    return this.buscarPorId(t.id);
  }

  actualizar(id, t) {
    this.db
      .prepare(
        `UPDATE tareas SET titulo=@titulo, descripcion=@descripcion, materia=@materia, tipo=@tipo,
         fecha_entrega=@fechaEntrega, prioridad=@prioridad, estado=@estado, favorita=@favorita WHERE id=@id`
      )
      .run({ ...t, id, favorita: t.favorita ? 1 : 0 });
    return this.buscarPorId(id);
  }

  eliminar(id) {
    return this.db.prepare('DELETE FROM tareas WHERE id = ?').run(id).changes > 0;
  }

  materias() {
    return this.db.prepare('SELECT DISTINCT materia FROM tareas ORDER BY materia').all().map((f) => f.materia);
  }
}
