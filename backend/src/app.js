import express from 'express';
import { TareaController } from './controllers/tareaController.js';
import { crearRutasTareas } from './routes/tareaRoutes.js';
import { manejarErrores, noEncontrado } from './middlewares/errores.js';

// Arma la app de Express con un servicio ya construido (así los tests pueden inyectar el suyo).
export function crearApp(servicio) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  app.get('/api/salud', (_req, res) => res.json({ ok: true }));
  app.use('/api/tareas', crearRutasTareas(new TareaController(servicio)));
  app.use(noEncontrado);
  app.use(manejarErrores);
  return app;
}
