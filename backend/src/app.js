import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import routinesRouter from './routes/routines.js';
import profileRouter from './routes/profile.js';
import workoutsRouter from './routes/workouts.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '4mb' }));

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
