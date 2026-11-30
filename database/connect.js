// Conexión compartida por los scripts de database/. Usa MONGODB_URI de backend/.env.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

// mongoose ya está instalado en backend/, no se instala dos veces.
const mongoose = createRequire(new URL('../backend/package.json', import.meta.url))('mongoose');

export const { ObjectId } = mongoose.mongo;

export const DB_NAME = 'onemorerep_t3';

export async function connect() {
  try {
    process.loadEnvFile(fileURLToPath(new URL('../backend/.env', import.meta.url)));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error; // sin archivo, se usa la variable del entorno
  }
  if (!process.env.MONGODB_URI) throw new Error('Falta MONGODB_URI en backend/.env.');

  await mongoose.connect(process.env.MONGODB_URI, { dbName: DB_NAME });
  return { db: mongoose.connection.db, close: () => mongoose.disconnect() };
}
