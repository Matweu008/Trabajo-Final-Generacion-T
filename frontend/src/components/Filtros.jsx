const ESTADOS = ['Pendiente', 'En progreso', 'Completada'];
const TIPOS = ['TP', 'Examen', 'Carpeta', 'Recuperatorio', 'Otro'];
const PRIORIDADES = ['Alta', 'Media', 'Baja'];

function Selector({ etiqueta, valor, opciones, onChange, textoTodos }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      <select value={valor} onChange={(e) => onChange(e.target.value)}>
        <option value="">{textoTodos}</option>
        {opciones.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Filtros({ filtros, materias, hayFiltros, onCambiar, onLimpiar }) {
  return (
    <section className="filtros" aria-label="Buscar y filtrar">
      <label className="campo campo-buscar">
        <span>Buscar</span>
        <input type="search" placeholder="Título o descripción" value={filtros.q} onChange={(e) => onCambiar('q', e.target.value)} />
      </label>
      <Selector etiqueta="Materia" valor={filtros.materia} opciones={materias} textoTodos="Todas" onChange={(v) => onCambiar('materia', v)} />
      <Selector etiqueta="Estado" valor={filtros.estado} opciones={ESTADOS} textoTodos="Todos" onChange={(v) => onCambiar('estado', v)} />
      <Selector etiqueta="Tipo" valor={filtros.tipo} opciones={TIPOS} textoTodos="Todos" onChange={(v) => onCambiar('tipo', v)} />
      <Selector etiqueta="Prioridad" valor={filtros.prioridad} opciones={PRIORIDADES} textoTodos="Todas" onChange={(v) => onCambiar('prioridad', v)} />
      <label className="campo">
        <span>Ordenar por</span>
        <select value={filtros.orden} onChange={(e) => onCambiar('orden', e.target.value)}>
          <option value="fecha">Fecha de entrega</option>
          <option value="prioridad">Prioridad</option>
        </select>
      </label>
      {hayFiltros && (
        <button type="button" className="boton-texto" onClick={onLimpiar}>
          Limpiar filtros
        </button>
      )}
    </section>
  );
}
