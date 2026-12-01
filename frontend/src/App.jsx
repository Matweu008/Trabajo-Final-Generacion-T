import { useState } from 'react';
import { useTareas } from './hooks/useTareas.js';
import Resumen from './components/Resumen.jsx';
import Filtros from './components/Filtros.jsx';
import TarjetaTarea from './components/TarjetaTarea.jsx';
import FormularioTarea from './components/FormularioTarea.jsx';

export default function App() {
  const t = useTareas();
  // null = formulario cerrado, 'nueva' = crear, objeto tarea = editar
  const [formulario, setFormulario] = useState(null);

  async function guardar(id, datos) {
    await t.guardar(id, datos);
    setFormulario(null);
  }

  const alternarCompletada = (tarea) =>
    t.actualizarRapido(tarea.id, { estado: tarea.estado === 'Completada' ? 'Pendiente' : 'Completada' });
  const alternarFavorita = (tarea) => t.actualizarRapido(tarea.id, { favorita: !tarea.favorita });

  return (
    <div className="pagina">
      <header className="cabecera">
        <div>
          <h1>EntregaFácil</h1>
          <p>Todas tus entregas y exámenes en un solo lugar.</p>
        </div>
        <button type="button" className="boton-primario" onClick={() => setFormulario('nueva')}>
          Nueva tarea
        </button>
      </header>

      <Resumen {...t.resumen} />
      <Filtros filtros={t.filtros} materias={t.materias} hayFiltros={t.hayFiltros} onCambiar={t.cambiarFiltro} onLimpiar={t.limpiarFiltros} />

      {t.error && (
        <p className="aviso-error" role="alert">
          {t.error}
        </p>
      )}

      <main>
        {t.cargando ? (
          <p className="vacio">Cargando tareas…</p>
        ) : t.tareas.length === 0 ? (
          <p className="vacio">
            {t.hayFiltros ? 'Ninguna tarea coincide con los filtros.' : 'Todavía no cargaste nada. Creá tu primera tarea con el botón “Nueva tarea”.'}
          </p>
        ) : (
          <ul className="lista">
            {t.tareas.map((tarea) => (
              <TarjetaTarea
                key={tarea.id}
                tarea={tarea}
                onAlternarCompletada={alternarCompletada}
                onAlternarFavorita={alternarFavorita}
                onEditar={setFormulario}
                onEliminar={t.eliminar}
              />
            ))}
          </ul>
        )}
      </main>

      {formulario && (
        <FormularioTarea
          tarea={formulario === 'nueva' ? null : formulario}
          materias={t.materias}
          onGuardar={guardar}
          onCancelar={() => setFormulario(null)}
        />
      )}
    </div>
  );
}
