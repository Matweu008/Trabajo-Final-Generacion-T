import 'dotenv/config';

export const config = {
  puerto: Number(process.env.PORT) || 3001,
  rutaDb: process.env.DB_PATH || './data/entregafacil.db',
  zonaHoraria: process.env.ZONA_HORARIA || 'America/Argentina/Buenos_Aires',
};
