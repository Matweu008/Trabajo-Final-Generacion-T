import { config } from './config.js';
import { abrirBase } from './db/conexion.js';
import { migrar } from './db/migrar.js';
import { TareaRepository } from './repositories/tareaRepository.js';
import { TareaService } from './services/tareaService.js';
import { Reloj } from './utils/reloj.js';
import { crearApp } from './app.js';

const db = abrirBase(config.rutaDb);
migrar(db);

const servicio = new TareaService({
  repositorio: new TareaRepository(db),
  reloj: new Reloj(),
  zonaHoraria: config.zonaHoraria,
});

crearApp(servicio).listen(config.puerto, () => {
  console.log(`EntregaFácil API escuchando en http://localhost:${config.puerto}`);
});
