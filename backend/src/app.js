import cors from 'cors';
import express from 'express';
import { initializeApp } from 'firebase-admin/app';
import mongoose from 'mongoose';
import routinesRouter from './routes/routines.js';
import profileRouter from './routes/profile.js';
import workoutsRouter from './routes/workouts.js';

const app = express();

// Sin argumentos usa las credenciales por defecto. En Vercel basta GOOGLE_CLOUD_PROJECT para verificar tokens.
initializeApp();

let connection;

/** Conecta una sola vez y reutiliza la conexión (en Vercel no hay un arranque único). */
export function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('Falta MONGODB_URI. Configura las variables de backend/.env.');
  // Base con validación, índices y datos de ejemplo (la creó database/schema/apply.js). Sin dbName, Mongoose usaría "test".
  connection ??= mongoose.connect(process.env.MONGODB_URI, { dbName: 'onemorerep_t3' }).catch((error) => {
    connection = undefined; // para reintentar en la siguiente petición
    throw error;
  });
  return connection;
}

app.use(cors());
app.use(express.json({ limit: '4mb' }));
app.use(async (_request, _response, next) => {
  await connectDatabase();
  next();
});

app.get('/health', (_request, response) => {
  response.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.use('/api/routines', routinesRouter);
app.use('/api/workouts', workoutsRouter);
app.use('/api/profile', profileRouter);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: 'Ocurrió un error interno en el servidor.' });
});

export default app;
