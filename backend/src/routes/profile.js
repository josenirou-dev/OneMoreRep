import { Router } from 'express';
import { requireAuth } from '../middleware/require-auth.js';
import { User } from '../models/user.js';

const router = Router();

router.use(requireAuth);

const goals = new Set(['muscle', 'fat', 'maintain', 'strength']);
const levels = new Set(['beginner', 'intermediate', 'advanced']);

const toProfile = (user) => ({
  displayName: user?.displayName ?? null,
  heightCm: user?.heightCm ?? null,
  weightKg: user?.weightKg ?? null,
  goal: user?.goal ?? null,
  level: user?.level ?? null,
  weeklyDays: user?.weeklyDays ?? null
});

/** Un número opcional dentro de un rango: null si no viene, undefined si es inválido. */
function optionalNumber(value, min, max, integer) {
  if (value == null || value === '') return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) return undefined;
  if (integer && !Number.isInteger(value)) return undefined;
  return value;
}

/** Valida el cuerpo del perfil. Devuelve { error } o { data } con los campos ya normalizados. */
export function parseProfile(body) {
  const displayName = typeof body?.displayName === 'string' ? body.displayName.trim() : '';
  if (!displayName || displayName.length > 80) return { error: 'Escribe un nombre de hasta 80 caracteres.' };

  const heightCm = optionalNumber(body.heightCm, 100, 250, true);
  if (heightCm === undefined) return { error: 'La estatura debe ser un número entero entre 100 y 250 cm.' };

  const weightKg = optionalNumber(body.weightKg, 20, 400, false);
  if (weightKg === undefined) return { error: 'El peso debe estar entre 20 y 400 kg.' };

  const weeklyDays = optionalNumber(body.weeklyDays, 1, 7, true);
  if (weeklyDays === undefined) return { error: 'Los días por semana deben ser de 1 a 7.' };

  const goal = body.goal ?? null;
  if (goal !== null && !goals.has(goal)) return { error: 'El objetivo no es válido.' };

  const level = body.level ?? null;
  if (level !== null && !levels.has(level)) return { error: 'El nivel no es válido.' };

  return { data: { displayName, heightCm, weightKg, goal, level, weeklyDays } };
}

// Perfil del usuario; si todavía no lo guardó, todos los campos vienen en null.
router.get('/', async (request, response, next) => {
  try {
    response.json(toProfile(await User.findOne({ firebaseUid: request.userId }).lean()));
  } catch (error) {
    next(error);
  }
});

// Crea el perfil la primera vez (upsert) y lo actualiza después.
router.put('/', async (request, response, next) => {
  const { error, data } = parseProfile(request.body);
  if (error) {
    response.status(400).json({ error });
    return;
  }
  if (!request.userEmail) {
    response.status(400).json({ error: 'Tu cuenta no tiene un correo asociado.' });
    return;
  }

  try {
    const user = await User.findOneAndUpdate(
      { firebaseUid: request.userId },
      { $set: data, $setOnInsert: { email: request.userEmail } },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    response.json(toProfile(user));
  } catch (err) {
    next(err);
  }
});

export default router;
