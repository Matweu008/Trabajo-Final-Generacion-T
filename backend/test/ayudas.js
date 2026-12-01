import { abrirBase } from '../src/db/conexion.js';
import { migrar } from '../src/db/migrar.js';
import { TareaRepository } from '../src/repositories/tareaRepository.js';
import { TareaService } from '../src/services/tareaService.js';
import { RelojFijo } from '../src/utils/reloj.js';

export const ZONA = 'America/Argentina/Buenos_Aires';

// Servicio con base en memoria y reloj fijo al 10/06/2026 al mediodía (hora Argentina).
export function crearServicioDePrueba() {
  const db = abrirBase(':memory:');
  migrar(db);
  const reloj = new RelojFijo('2026-06-10T15:00:00Z');
  const servicio = new TareaService({ repositorio: new TareaRepository(db), reloj, zonaHoraria: ZONA });
  return { servicio, reloj, db };
}

export const tareaValida = (extra = {}) => ({
  titulo: 'TP de Redes',
  materia: 'Redes',
  tipo: 'TP',
  fechaEntrega: '2026-06-20',
  prioridad: 'Alta',
  ...extra,
});
