import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBase } from '../src/db/conexion.js';
import { migrar } from '../src/db/migrar.js';

test('las migraciones se aplican una sola vez, aunque se corran de nuevo', () => {
  const db = abrirBase(':memory:');
  assert.deepEqual(migrar(db), ['001_crear_tareas.sql']);
  assert.deepEqual(migrar(db), []);
});

test('la base rechaza datos que rompen las reglas (CHECK de tipo)', () => {
  const db = abrirBase(':memory:');
  migrar(db);
  assert.throws(() =>
    db
      .prepare(`INSERT INTO tareas (id, titulo, materia, tipo, fecha_entrega, fecha_creacion) VALUES ('1','t','m','Chiste','2026-01-01','x')`)
      .run()
  );
});
