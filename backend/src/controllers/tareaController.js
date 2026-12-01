// Recibe la petición HTTP, llama al servicio y arma la respuesta. Sin reglas de negocio.
export class TareaController {
  constructor(servicio) {
    this.servicio = servicio;
  }

  listar = (req, res) => res.json(this.servicio.listar(req.query));
  obtener = (req, res) => res.json(this.servicio.obtener(req.params.id));
  crear = (req, res) => res.status(201).json(this.servicio.crear(req.body));
  actualizar = (req, res) => res.json(this.servicio.actualizar(req.params.id, req.body));
  eliminar = (req, res) => {
    this.servicio.eliminar(req.params.id);
    res.status(204).end();
  };
  resumen = (_req, res) => res.json(this.servicio.resumen());
  materias = (_req, res) => res.json(this.servicio.materias());
}
