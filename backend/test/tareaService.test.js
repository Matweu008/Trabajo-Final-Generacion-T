import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ErrorApp } from '../src/utils/errores.js';
import { crearServicioDePrueba, tareaValida } from './ayudas.js';

// ---------- Crear: caso correcto, inválidos y límite ----------

test('crea una tarea válida con valores por defecto', () => {
  const { servicio } = crearServicioDePrueba();
  const t = servicio.crear({ titulo: 'Carpeta de Física', materia: 'Física', fechaEntrega: '2026-06-30' });
  assert.equal(t.estado, 'Pendiente');
  assert.equal(t.tipo, 'TP');
  assert.equal(t.prioridad, 'Media');
  assert.equal(t.favorita, false);
  assert.ok(t.id);
});

test('rechaza datos inválidos: sin título, sin materia, sin fecha', () => {
  const { servicio } = crearServicioDePrueba();
  assert.throws(
    () => servicio.crear({}),
    (e) => e instanceof ErrorApp && e.estado === 400 && e.detalles.length === 3
  );
});

test('rechaza una fecha que no existe (31 de febrero) y un formato incorrecto', () => {
  const { servicio } = crearServicioDePrueba();
  assert.throws(() => servicio.crear(tareaValida({ fechaEntrega: '2026-02-31' })), ErrorApp);
  assert.throws(() => servicio.crear(tareaValida({ fechaEntrega: '20/06/2026' })), ErrorApp);
});

test('rechaza tipo, prioridad y estado fuera de las opciones', () => {
  const { servicio } = crearServicioDePrueba();
  assert.throws(() => servicio.crear(tareaValida({ tipo: 'Chiste' })), ErrorApp);
  assert.throws(() => servicio.crear(tareaValida({ prioridad: 'Urgentísima' })), ErrorApp);
  assert.throws(() => servicio.crear(tareaValida({ estado: 'Hecha' })), ErrorApp);
});

test('límite: título de 80 caracteres se acepta y de 81 se rechaza', () => {
  const { servicio } = crearServicioDePrueba();
  assert.doesNotThrow(() => servicio.crear(tareaValida({ titulo: 'a'.repeat(80) })));
  assert.throws(() => servicio.crear(tareaValida({ titulo: 'a'.repeat(81) })), ErrorApp);
});

test('límite: descripción de 500 caracteres se acepta y de 501 se rechaza', () => {
  const { servicio } = crearServicioDePrueba();
  assert.doesNotThrow(() => servicio.crear(tareaValida({ descripcion: 'b'.repeat(500) })));
  assert.throws(() => servicio.crear(tareaValida({ descripcion: 'b'.repeat(501) })), ErrorApp);
});

test('un título de solo espacios cuenta como vacío', () => {
  const { servicio } = crearServicioDePrueba();
  assert.throws(() => servicio.crear(tareaValida({ titulo: '    ' })), ErrorApp);
});

// ---------- Urgencia con el Reloj controlado ----------

test('urgencia: vencida, hoy, mañana y normal según el Reloj', () => {
  const { servicio } = crearServicioDePrueba(); // hoy = 2026-06-10
  const urgencia = (fecha) => servicio.crear(tareaValida({ fechaEntrega: fecha })).urgencia;
  assert.equal(urgencia('2026-06-09'), 'vencida');
  assert.equal(urgencia('2026-06-10'), 'hoy');
  assert.equal(urgencia('2026-06-11'), 'manana');
  assert.equal(urgencia('2026-06-12'), 'normal');
});

test('adelantar el Reloj un día cambia la urgencia sin esperar', () => {
  const { servicio, reloj } = crearServicioDePrueba();
  const { id } = servicio.crear(tareaValida({ fechaEntrega: '2026-06-11' }));
  assert.equal(servicio.obtener(id).urgencia, 'manana');
  reloj.adelantarDias(1);
  assert.equal(servicio.obtener(id).urgencia, 'hoy');
  reloj.adelantarDias(1);
  assert.equal(servicio.obtener(id).urgencia, 'vencida');
});

test('una tarea completada nunca figura como vencida', () => {
  const { servicio } = crearServicioDePrueba();
  const t = servicio.crear(tareaValida({ fechaEntrega: '2026-06-01', estado: 'Completada' }));
  assert.equal(t.urgencia, 'completada');
});

test('la hora de Argentina decide el "hoy": 01:00 UTC del 11 todavía es 10 en Buenos Aires', () => {
  const { servicio, reloj } = crearServicioDePrueba();
  reloj.actual = new Date('2026-06-11T01:00:00Z');
  const t = servicio.crear(tareaValida({ fechaEntrega: '2026-06-10' }));
  assert.equal(t.urgencia, 'hoy');
});

// ---------- Actualizar, eliminar, listar, resumen ----------

test('actualiza solo los campos enviados y conserva el resto', () => {
  const { servicio } = crearServicioDePrueba();
  const { id } = servicio.crear(tareaValida());
  const t = servicio.actualizar(id, { estado: 'Completada' });
  assert.equal(t.estado, 'Completada');
  assert.equal(t.titulo, 'TP de Redes');
});

test('actualizar con datos inválidos devuelve 400 y no cambia la tarea', () => {
  const { servicio } = crearServicioDePrueba();
  const { id } = servicio.crear(tareaValida());
  assert.throws(() => servicio.actualizar(id, { titulo: '' }), ErrorApp);
  assert.equal(servicio.obtener(id).titulo, 'TP de Redes');
});

test('obtener, actualizar y eliminar un id inexistente da 404', () => {
  const { servicio } = crearServicioDePrueba();
  for (const accion of [() => servicio.obtener('x'), () => servicio.actualizar('x', {}), () => servicio.eliminar('x')]) {
    assert.throws(accion, (e) => e instanceof ErrorApp && e.estado === 404);
  }
});

test('listar busca por texto, filtra y ordena', () => {
  const { servicio } = crearServicioDePrueba();
  servicio.crear(tareaValida({ titulo: 'Switching LAN', materia: 'Redes', prioridad: 'Baja', fechaEntrega: '2026-06-15' }));
  servicio.crear(tareaValida({ titulo: 'Trigger de auditoría', materia: 'Base de datos', prioridad: 'Alta', fechaEntrega: '2026-06-18' }));
  servicio.crear(tareaValida({ titulo: 'Examen de PHP', materia: 'Programación', tipo: 'Examen', prioridad: 'Media', fechaEntrega: '2026-06-12' }));

  assert.deepEqual(servicio.listar({ q: 'switch' }).map((t) => t.titulo), ['Switching LAN']);
  assert.equal(servicio.listar({ materia: 'Redes' }).length, 1);
  assert.equal(servicio.listar({ tipo: 'Examen' }).length, 1);
  assert.deepEqual(servicio.listar({ orden: 'fecha' }).map((t) => t.fechaEntrega), ['2026-06-12', '2026-06-15', '2026-06-18']);
  assert.deepEqual(servicio.listar({ orden: 'prioridad' }).map((t) => t.prioridad), ['Alta', 'Media', 'Baja']);
  assert.throws(() => servicio.listar({ orden: 'color' }), ErrorApp);
});

test('la búsqueda trata % y _ como texto común, no como comodines', () => {
  const { servicio } = crearServicioDePrueba();
  servicio.crear(tareaValida({ titulo: 'Entrega 100% terminada' }));
  servicio.crear(tareaValida({ titulo: 'Otra cosa' }));
  assert.equal(servicio.listar({ q: '100%' }).length, 1);
  assert.equal(servicio.listar({ q: '%' }).length, 1);
});

test('resumen cuenta pendientes, vencidas y completadas', () => {
  const { servicio } = crearServicioDePrueba();
  servicio.crear(tareaValida({ fechaEntrega: '2026-06-01' })); // vencida
  servicio.crear(tareaValida({ fechaEntrega: '2026-06-20' })); // pendiente
  servicio.crear(tareaValida({ estado: 'Completada' }));
  assert.deepEqual(servicio.resumen(), { pendientes: 2, vencidas: 1, completadas: 1 });
});
