import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/tareasApi.js';

const FILTROS_INICIALES = { q: '', materia: '', estado: '', tipo: '', prioridad: '', orden: 'fecha' };

// Guarda en un solo lugar el estado de la pantalla: tareas, filtros, resumen y errores.
export function useTareas() {
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [tareas, setTareas] = useState([]);
  const [resumen, setResumen] = useState({ pendientes: 0, vencidas: 0, completadas: 0 });
  const [materias, setMaterias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const refrescar = useCallback(async () => {
    try {
      const [lista, res, mats] = await Promise.all([api.listarTareas(filtros), api.obtenerResumen(), api.obtenerMaterias()]);
      setTareas(lista);
      setResumen(res);
      setMaterias(mats);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [filtros]);

  // Recarga cuando cambian los filtros (con una pequeña espera mientras se escribe en el buscador).
  useEffect(() => {
    const espera = setTimeout(refrescar, 250);
    return () => clearTimeout(espera);
  }, [refrescar]);

  const cambiarFiltro = (campo, valor) => setFiltros((f) => ({ ...f, [campo]: valor }));
  const limpiarFiltros = () => setFiltros(FILTROS_INICIALES);

  async function guardar(id, datos) {
    if (id) await api.editarTarea(id, datos);
    else await api.crearTarea(datos);
    await refrescar();
  }

  async function actualizarRapido(id, cambios) {
    try {
      await api.editarTarea(id, cambios);
      await refrescar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function eliminar(id) {
    try {
      await api.eliminarTarea(id);
      await refrescar();
    } catch (e) {
      setError(e.message);
    }
  }

  const hayFiltros = Object.entries(filtros).some(([k, v]) => k !== 'orden' && v);

  return { filtros, tareas, resumen, materias, cargando, error, hayFiltros, cambiarFiltro, limpiarFiltros, guardar, actualizarRapido, eliminar };
}
