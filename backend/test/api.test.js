import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { crearApp } from '../src/app.js';
import { crearServicioDePrueba, tareaValida } from './ayudas.js';

let servidor;
let base;

before(async () => {
  const { servicio } = crearServicioDePrueba();
  servidor = crearApp(servicio).listen(0);
  base = `http://localhost:${servidor.address().port}/api`;
});

after(() => servidor.close());

const pedir = (ruta, opciones = {}) =>
  fetch(`${base}${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });

test('POST /tareas crea y devuelve 201 con la urgencia calculada', async () => {
  const res = await pedir('/tareas', { method: 'POST', body: tareaValida() });
  assert.equal(res.status, 201);
  const t = await res.json();
  assert.equal(t.urgencia, 'normal');
});

test('POST /tareas con datos incompletos devuelve 400 y el detalle', async () => {
  const res = await pedir('/tareas', { method: 'POST', body: { titulo: 'Solo título' } });
  assert.equal(res.status, 400);
  const cuerpo = await res.json();
  assert.ok(cuerpo.detalles.length >= 2);
});

test('POST /tareas con un JSON roto devuelve 400', async () => {
  const res = await fetch(`${base}/tareas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{roto' });
  assert.equal(res.status, 400);
});

test('GET /tareas/:id inexistente devuelve 404', async () => {
  assert.equal((await pedir('/tareas/no-existe')).status, 404);
});

test('flujo completo: crear, editar, listar con filtro, resumen y eliminar', async () => {
  const creada = await (await pedir('/tareas', { method: 'POST', body: tareaValida({ titulo: 'Flujo completo', materia: 'Prácticas' }) })).json();

  const editada = await pedir(`/tareas/${creada.id}`, { method: 'PUT', body: { estado: 'Completada', favorita: true } });
  assert.equal(editada.status, 200);
  assert.equal((await editada.json()).urgencia, 'completada');

  const filtradas = await (await pedir('/tareas?materia=Pr%C3%A1cticas')).json();
  assert.equal(filtradas.length, 1);

  const resumen = await (await pedir('/tareas/resumen')).json();
  assert.ok(resumen.completadas >= 1);

  const materias = await (await pedir('/tareas/materias')).json();
  assert.ok(materias.includes('Prácticas'));

  assert.equal((await pedir(`/tareas/${creada.id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await pedir(`/tareas/${creada.id}`)).status, 404);
});

test('una ruta que no existe devuelve 404 en JSON', async () => {
  const res = await pedir('/nada');
  assert.equal(res.status, 404);
  assert.ok((await res.json()).error);
});
