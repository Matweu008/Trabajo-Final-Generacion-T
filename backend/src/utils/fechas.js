const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Devuelve "AAAA-MM-DD" para la fecha de hoy en la zona horaria indicada.
export function hoyISO(reloj, zonaHoraria) {
  return reloj.ahora().toLocaleDateString('sv-SE', { timeZone: zonaHoraria });
}

// true si el texto es AAAA-MM-DD y es un día que existe (rechaza 2026-02-31).
export function esFechaValida(texto) {
  if (typeof texto !== 'string' || !FORMATO_FECHA.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

// Días que faltan desde "desde" hasta "hasta" (negativo si ya pasó).
export function diasEntre(desdeISO, hastaISO) {
  const desde = Date.parse(`${desdeISO}T00:00:00Z`);
  const hasta = Date.parse(`${hastaISO}T00:00:00Z`);
  return Math.round((hasta - desde) / MS_POR_DIA);
}
