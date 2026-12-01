import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirBase } from './conexion.js';
import { config } from '../config.js';

const CARPETA_MIGRACIONES = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../migrations');

// Aplica, en orden, los .sql que todavía no se corrieron. Se puede llamar muchas veces.
export function migrar(db, carpeta = CARPETA_MIGRACIONES) {
  db.exec(`CREATE TABLE IF NOT EXISTS migraciones (
    nombre TEXT PRIMARY KEY,
    aplicada_en TEXT NOT NULL
  )`);

  const aplicadas = new Set(db.prepare('SELECT nombre FROM migraciones').all().map((fila) => fila.nombre));
  const archivos = fs.readdirSync(carpeta).filter((f) => f.endsWith('.sql')).sort();
  const nuevas = [];

  for (const archivo of archivos) {
    if (aplicadas.has(archivo)) continue;
    const sql = fs.readFileSync(path.join(carpeta, archivo), 'utf8');
    db.transaction(() => {
      db.exec(sql);
      db.prepare('INSERT INTO migraciones (nombre, aplicada_en) VALUES (?, ?)').run(archivo, new Date().toISOString());
    })();
    nuevas.push(archivo);
  }
  return nuevas;
}

// Si se ejecuta con "npm run migrate"
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = abrirBase(config.rutaDb);
  const nuevas = migrar(db);
  console.log(nuevas.length ? `Migraciones aplicadas: ${nuevas.join(', ')}` : 'La base ya estaba al día.');
}
