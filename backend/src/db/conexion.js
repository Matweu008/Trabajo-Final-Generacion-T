import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

// Abre (o crea) la base. Con ':memory:' queda en RAM, ideal para tests.
export function abrirBase(ruta) {
  if (ruta !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(ruta)), { recursive: true });
  const db = new Database(ruta);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}
