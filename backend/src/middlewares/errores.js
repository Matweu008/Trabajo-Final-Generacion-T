import { ErrorApp } from '../utils/errores.js';

export function noEncontrado(_req, res) {
  res.status(404).json({ error: 'Ruta inexistente.' });
}

// Convierte cualquier error en una respuesta JSON con el código HTTP correcto.
export function manejarErrores(err, _req, res, _next) {
  if (err instanceof ErrorApp) {
    return res.status(err.estado).json({ error: err.message, detalles: err.detalles });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.', detalles: [] });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor.', detalles: [] });
}
