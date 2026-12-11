import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import { Workout } from '../models/workout.js';

const router = Router();

router.use(requireAuth);

// Historial del usuario, del más reciente al más antiguo. Usa el índice (ownerId, createdAt).
// shortcut: tope fijo de 200 entrenamientos, paginar con ?before= si el historial crece.
router.get('/', async (request, response, next) => {
  try {
    const workouts = await Workout.find({ ownerId: request.userId }).sort({ createdAt: -1 }).limit(200).lean();
    response.json(workouts);
  } catch (error) {
    next(error);
  }
});

export default router;
