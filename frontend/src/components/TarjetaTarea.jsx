const ETIQUETA_URGENCIA = {
  vencida: 'Vencida',
  hoy: 'Vence hoy',
  manana: 'Vence mañana',
  completada: 'Completada',
  normal: '',
};

function formatearFecha(iso) {
  const [anio, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${anio}`;
}

export default function TarjetaTarea({ tarea, onAlternarCompletada, onAlternarFavorita, onEditar, onEliminar }) {
  const completada = tarea.estado === 'Completada';
  const etiqueta = ETIQUETA_URGENCIA[tarea.urgencia];

  function confirmarEliminar() {
    if (window.confirm(`¿Eliminar "${tarea.titulo}"? Esta acción no se puede deshacer.`)) onEliminar(tarea.id);
  }

  return (
    <li className={`tarjeta urgencia-${tarea.urgencia}`}>
      <div className="tarjeta-cuerpo">
        <div className="tarjeta-titulo">
          <h3 className={completada ? 'tachado' : ''}>{tarea.titulo}</h3>
          {etiqueta && <span className="sello">{etiqueta}</span>}
        </div>
        <p className="meta">
          {tarea.materia} · {tarea.tipo} · prioridad {tarea.prioridad.toLowerCase()} · entrega {formatearFecha(tarea.fechaEntrega)}
          {tarea.estado === 'En progreso' && ' · en progreso'}
        </p>
        {tarea.descripcion && <p className="descripcion">{tarea.descripcion}</p>}
      </div>
      <div className="acciones">
        <button type="button" className="boton-primario chico" onClick={() => onAlternarCompletada(tarea)}>
          {completada ? 'Volver a pendiente' : 'Marcar completada'}
        </button>
        <button
          type="button"
          className={`boton-icono ${tarea.favorita ? 'activa' : ''}`}
          aria-pressed={tarea.favorita}
          aria-label={tarea.favorita ? 'Quitar de favoritas' : 'Marcar como favorita'}
          onClick={() => onAlternarFavorita(tarea)}
        >
          {tarea.favorita ? '★' : '☆'}
        </button>
        <button type="button" className="boton-texto" onClick={() => onEditar(tarea)}>
          Editar
        </button>
        <button type="button" className="boton-texto peligro" onClick={confirmarEliminar}>
          Eliminar
        </button>
      </div>
    </li>
  );
}
