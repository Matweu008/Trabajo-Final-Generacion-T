import { useEffect, useState } from 'react';

const TIPOS = ['TP', 'Examen', 'Carpeta', 'Recuperatorio', 'Otro'];
const PRIORIDADES = ['Baja', 'Media', 'Alta'];
const ESTADOS = ['Pendiente', 'En progreso', 'Completada'];
const VACIA = { titulo: '', descripcion: '', materia: '', tipo: 'TP', fechaEntrega: '', prioridad: 'Media', estado: 'Pendiente' };

// Mismas reglas que el backend, para avisar antes de enviar.
function validar(d) {
  const errores = [];
  if (!d.titulo.trim()) errores.push('Poné un título.');
  else if (d.titulo.trim().length > 80) errores.push('El título puede tener hasta 80 caracteres.');
  if (d.descripcion.length > 500) errores.push('La descripción puede tener hasta 500 caracteres.');
  if (!d.materia.trim()) errores.push('Indicá la materia.');
  if (!d.fechaEntrega) errores.push('Elegí la fecha de entrega.');
  return errores;
}

export default function FormularioTarea({ tarea, materias, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(tarea ?? VACIA);
  const [errores, setErrores] = useState([]);
  const [guardando, setGuardando] = useState(false);

  // Escape cierra el formulario.
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && onCancelar();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onCancelar]);

  const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    const problemas = validar(datos);
    if (problemas.length) return setErrores(problemas);
    setGuardando(true);
    try {
      await onGuardar(tarea?.id, {
        titulo: datos.titulo.trim(),
        descripcion: datos.descripcion,
        materia: datos.materia.trim(),
        tipo: datos.tipo,
        fechaEntrega: datos.fechaEntrega,
        prioridad: datos.prioridad,
        estado: datos.estado,
      });
    } catch (err) {
      setErrores(err.detalles?.length ? err.detalles : [err.message]);
      setGuardando(false);
    }
  }

  return (
    <div className="fondo-modal" onMouseDown={(e) => e.target === e.currentTarget && onCancelar()}>
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby="titulo-form" onSubmit={enviar} noValidate>
        <h2 id="titulo-form">{tarea ? 'Editar tarea' : 'Nueva tarea'}</h2>

        {errores.length > 0 && (
          <ul className="errores" role="alert">
            {errores.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}

        <label className="campo">
          <span>Título ({datos.titulo.length}/80)</span>
          <input value={datos.titulo} onChange={cambiar('titulo')} maxLength={80} autoFocus />
        </label>
        <label className="campo">
          <span>Materia</span>
          <input value={datos.materia} onChange={cambiar('materia')} list="lista-materias" placeholder="Ej.: Redes" />
          <datalist id="lista-materias">
            {materias.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
        <div className="fila-doble">
          <label className="campo">
            <span>Tipo</span>
            <select value={datos.tipo} onChange={cambiar('tipo')}>
              {TIPOS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Fecha de entrega</span>
            <input type="date" value={datos.fechaEntrega} onChange={cambiar('fechaEntrega')} />
          </label>
          <label className="campo">
            <span>Prioridad</span>
            <select value={datos.prioridad} onChange={cambiar('prioridad')}>
              {PRIORIDADES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            <span>Estado</span>
            <select value={datos.estado} onChange={cambiar('estado')}>
              {ESTADOS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="campo">
          <span>Descripción, opcional ({datos.descripcion.length}/500)</span>
          <textarea rows={3} value={datos.descripcion} onChange={cambiar('descripcion')} maxLength={500} />
        </label>

        <div className="modal-botones">
          <button type="button" className="boton-texto" onClick={onCancelar}>
            Cancelar
          </button>
          <button type="submit" className="boton-primario" disabled={guardando}>
            {tarea ? 'Guardar cambios' : 'Crear tarea'}
          </button>
        </div>
      </form>
    </div>
  );
}
