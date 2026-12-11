import type { Workout } from './api';

/**
 * Cálculos de la pantalla Progreso (sin React). Todo sale de la lista de entrenamientos guardados.
 */

const dayKey = (date: Date) => date.toDateString();

/** Repeticiones y series de un entrenamiento. */
export function workoutTotals(workout: Workout) {
  const sets = workout.exercises.flatMap((e) => e.sets);
  return { sets: sets.length, reps: sets.reduce((sum, s) => sum + s.reps, 0) };
}

/** Entrenamientos de los últimos 7 días, días seguidos entrenando (racha) y repeticiones totales. */
export function getStats(workouts: Workout[], now = new Date()) {
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const days = new Set(workouts.map((w) => dayKey(new Date(w.createdAt))));

  // La racha sigue viva si entrenaste hoy o ayer; después se cuentan los días hacia atrás.
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return {
    week: workouts.filter((w) => new Date(w.createdAt).getTime() >= weekAgo).length,
    streak,
    totalReps: workouts.reduce((sum, w) => sum + workoutTotals(w).reps, 0)
  };
}

export type PersonalRecord = { name: string; weight: number; reps: number };

/** Mejor serie de cada ejercicio: el mayor peso y, con el mismo peso, más repeticiones. */
export function getRecords(workouts: Workout[]): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();
  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) {
        const current = best.get(exercise.name);
        if (!current || set.weight > current.weight || (set.weight === current.weight && set.reps > current.reps)) {
          best.set(exercise.name, { name: exercise.name, weight: set.weight, reps: set.reps });
        }
      }
    }
  }
  return [...best.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
