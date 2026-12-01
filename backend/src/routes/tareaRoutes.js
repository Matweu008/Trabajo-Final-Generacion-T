import { Router } from 'express';

export function crearRutasTareas(controlador) {
  const router = Router();
  router.get('/resumen', controlador.resumen);
  router.get('/materias', controlador.materias);
  router.get('/', controlador.listar);
  router.post('/', controlador.crear);
  router.get('/:id', controlador.obtener);
  router.put('/:id', controlador.actualizar);
  router.delete('/:id', controlador.eliminar);
  return router;
}
