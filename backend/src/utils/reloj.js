// El sistema nunca llama a new Date() por su cuenta: le pide la hora a un Reloj.
// En producción se usa Reloj; en los tests, RelojFijo (se puede fijar y adelantar).

export class Reloj {
  ahora() {
    return new Date();
  }
}

export class RelojFijo {
  constructor(fechaISO) {
    this.actual = new Date(fechaISO);
  }

  ahora() {
    return new Date(this.actual);
  }

  adelantarDias(dias) {
    this.actual = new Date(this.actual.getTime() + dias * 24 * 60 * 60 * 1000);
  }
}
