// Única parte del frontend que habla con el servidor.
const BASE = '/api/tareas';

export class ErrorApi extends Error {
  constructor(mensaje, detalles = []) {
    super(mensaje);
    this.detalles = detalles;
  }
}

async function pedir(ruta = '', { metodo = 'GET', cuerpo } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${BASE}${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. Revisá que el backend esté prendido.');
  }
  if (respuesta.status === 204) return null;
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new ErrorApi(datos?.error ?? 'Algo salió mal.', datos?.detalles ?? []);
  return datos;
}

export function listarTareas(filtros) {
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) if (valor) params.set(clave, valor);
  const texto = params.toString();
  return pedir(texto ? `?${texto}` : '');
}

export const obtenerResumen = () => pedir('/resumen');
export const obtenerMaterias = () => pedir('/materias');
export const crearTarea = (datos) => pedir('', { metodo: 'POST', cuerpo: datos });
export const editarTarea = (id, cambios) => pedir(`/${id}`, { metodo: 'PUT', cuerpo: cambios });
export const eliminarTarea = (id) => pedir(`/${id}`, { metodo: 'DELETE' });
