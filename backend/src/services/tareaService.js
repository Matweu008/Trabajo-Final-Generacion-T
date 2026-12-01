import { randomUUID } from 'node:crypto';
import { ErrorApp } from '../utils/errores.js';
import { diasEntre, esFechaValida, hoyISO } from '../utils/fechas.js';

export const TIPOS = ['TP', 'Examen', 'Carpeta', 'Recuperatorio', 'Otro'];
export const PRIORIDADES = ['Baja', 'Media', 'Alta'];
export const ESTADOS = ['Pendiente', 'En progreso', 'Completada'];
const ORDENES = ['fecha', 'prioridad'];

const MAX_TITULO = 80;
const MAX_DESCRIPCION = 500;

// Reglas de negocio de EntregaFácil. No sabe nada de HTTP ni de SQL.
export class TareaService {
  constructor({ repositorio, reloj, zonaHoraria }) {
    this.repositorio = repositorio;
    this.reloj = reloj;
    this.zonaHoraria = zonaHoraria;
  }

  // Valida los datos completos de una tarea. Devuelve la lista de problemas (vacía si está todo bien).
  validar(datos) {
    const errores = [];
    const titulo = typeof datos.titulo === 'string' ? datos.titulo.trim() : '';
    const materia = typeof datos.materia === 'string' ? datos.materia.trim() : '';

    if (!titulo) errores.push('El título es obligatorio.');
    else if (titulo.length > MAX_TITULO) errores.push(`El título no puede superar los ${MAX_TITULO} caracteres.`);

    if (datos.descripcion !== undefined && typeof datos.descripcion !== 'string') {
      errores.push('La descripción tiene que ser texto.');
    } else if ((datos.descripcion ?? '').length > MAX_DESCRIPCION) {
      errores.push(`La descripción no puede superar los ${MAX_DESCRIPCION} caracteres.`);
    }

    if (!materia) errores.push('La materia es obligatoria.');
    if (!TIPOS.includes(datos.tipo)) errores.push(`El tipo tiene que ser uno de: ${TIPOS.join(', ')}.`);
    if (!PRIORIDADES.includes(datos.prioridad)) errores.push(`La prioridad tiene que ser una de: ${PRIORIDADES.join(', ')}.`);
    if (!ESTADOS.includes(datos.estado)) errores.push(`El estado tiene que ser uno de: ${ESTADOS.join(', ')}.`);
    if (!datos.fechaEntrega) errores.push('La fecha de entrega es obligatoria.');
    else if (!esFechaValida(datos.fechaEntrega)) errores.push('La fecha de entrega tiene que ser una fecha real con formato AAAA-MM-DD.');
    if (datos.favorita !== undefined && typeof datos.favorita !== 'boolean') errores.push('"favorita" tiene que ser verdadero o falso.');

    return errores;
  }

  // Calcula qué tan urgente es una tarea según la hora que dice el Reloj.
  urgencia(tarea) {
    if (tarea.estado === 'Completada') return 'completada';
    const dias = diasEntre(hoyISO(this.reloj, this.zonaHoraria), tarea.fechaEntrega);
    if (dias < 0) return 'vencida';
    if (dias === 0) return 'hoy';
    if (dias === 1) return 'manana';
    return 'normal';
  }

  conUrgencia(tarea) {
    return { ...tarea, urgencia: this.urgencia(tarea) };
  }

  listar(filtros = {}) {
    if (filtros.orden && !ORDENES.includes(filtros.orden)) throw new ErrorApp(400, `El orden tiene que ser: ${ORDENES.join(' o ')}.`);
    for (const [campo, lista] of [['estado', ESTADOS], ['tipo', TIPOS], ['prioridad', PRIORIDADES]]) {
      if (filtros[campo] && !lista.includes(filtros[campo])) throw new ErrorApp(400, `Filtro "${campo}" inválido.`);
    }
    return this.repositorio.listar(filtros).map((t) => this.conUrgencia(t));
  }

  obtener(id) {
    const tarea = this.repositorio.buscarPorId(id);
    if (!tarea) throw new ErrorApp(404, 'No existe una tarea con ese id.');
    return this.conUrgencia(tarea);
  }

  crear(datos = {}) {
    const nueva = {
      id: randomUUID(),
      titulo: (datos.titulo ?? '').toString().trim(),
      descripcion: datos.descripcion ?? '',
      materia: (datos.materia ?? '').toString().trim(),
      tipo: datos.tipo ?? 'TP',
      fechaEntrega: datos.fechaEntrega,
      prioridad: datos.prioridad ?? 'Media',
      estado: datos.estado ?? 'Pendiente',
      fechaCreacion: this.reloj.ahora().toISOString(),
      favorita: datos.favorita ?? false,
    };
    const errores = this.validar(nueva);
    if (errores.length) throw new ErrorApp(400, 'Datos inválidos.', errores);
    return this.conUrgencia(this.repositorio.crear(nueva));
  }

  // Actualiza solo los campos enviados y valida el resultado completo.
  actualizar(id, cambios = {}) {
    const actual = this.repositorio.buscarPorId(id);
    if (!actual) throw new ErrorApp(404, 'No existe una tarea con ese id.');
    const campos = ['titulo', 'descripcion', 'materia', 'tipo', 'fechaEntrega', 'prioridad', 'estado', 'favorita'];
    const fusion = { ...actual };
    for (const campo of campos) if (cambios[campo] !== undefined) fusion[campo] = cambios[campo];
    if (typeof fusion.titulo === 'string') fusion.titulo = fusion.titulo.trim();
    if (typeof fusion.materia === 'string') fusion.materia = fusion.materia.trim();

    const errores = this.validar(fusion);
    if (errores.length) throw new ErrorApp(400, 'Datos inválidos.', errores);
    return this.conUrgencia(this.repositorio.actualizar(id, fusion));
  }

  eliminar(id) {
    if (!this.repositorio.eliminar(id)) throw new ErrorApp(404, 'No existe una tarea con ese id.');
  }

  materias() {
    return this.repositorio.materias();
  }

  resumen() {
    const tareas = this.listar();
    return {
      pendientes: tareas.filter((t) => t.estado !== 'Completada').length,
      vencidas: tareas.filter((t) => t.urgencia === 'vencida').length,
      completadas: tareas.filter((t) => t.estado === 'Completada').length,
    };
  }
}
