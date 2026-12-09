import type { RoutineExercise } from './api';

/**
 * Lógica pura de ejercicios (sin React): validar un ejercicio y mostrar su tipo de carga.
 * Está separada de las pantallas para poder entenderla y probarla por sí sola.
 */

// Límites de las rutinas (los mismos que valida el backend)
export const MAX_EXERCISES = 20;
export const MAX_SETS = 30;
export const MAX_NAME_LENGTH = 80;
export const MAX_WEIGHT_KG = 9999;

type LoadType = RoutineExercise['loadType'];

/** Datos de un ejercicio tal como se escriben en el formulario (todo es texto). */
export type ExerciseFormValues = {
  name: string;
  sets: string;
  weightKg: string;
  usesBodyweight: boolean; // PC: peso corporal
  usesWeights: boolean; // Kg: carga externa
  photo: string | null; // foto opcional (data URI JPEG)
};

/** Un ejercicio ya validado, listo para guardar. */
export type ValidExercise = Pick<RoutineExercise, 'name' | 'sets' | 'loadType' | 'weightKg' | 'photo'>;

/** Convierte los dos chips (PC y Kg) en el tipo de carga que guarda la API. */
export function getLoadType(usesBodyweight: boolean, usesWeights: boolean): LoadType {
  if (usesBodyweight && usesWeights) return 'both';
  if (usesBodyweight) return 'bodyweight';
  if (usesWeights) return 'weighted';
  return null;
}

/** Texto de la carga para mostrar en la lista: "PC", "20 kg", "PC + 5 kg"... */
export function getLoadTypeLabel(loadType: LoadType | undefined, weightKg: number | null | undefined) {
  switch (loadType) {
    case 'bodyweight':
      return 'PC';
    case 'weighted':
      return weightKg != null ? `${weightKg} kg` : 'Kg sin cantidad';
    case 'both':
      return weightKg != null ? `PC + ${weightKg} kg` : 'PC + Kg sin cantidad';
    default:
      return 'Sin especificar';
  }
}

/**
 * Valida lo escrito en el formulario.
 * Devuelve `{ error }` con un mensaje para el usuario, o `{ exercise }` con el ejercicio listo.
 */
export function validateExercise(
  values: ExerciseFormValues
): { error: string } | { exercise: ValidExercise } {
  const name = values.name.trim();
  const sets = Number(values.sets);
  // El teclado de algunos teléfonos escribe coma decimal ("7,5"): se cambia por punto.
  const weightKg = Number(values.weightKg.replace(',', '.'));

  if (!name || name.length > MAX_NAME_LENGTH) {
    return { error: `Escribe un nombre de ejercicio de hasta ${MAX_NAME_LENGTH} caracteres.` };
  }
  if (!Number.isInteger(sets) || sets < 1 || sets > MAX_SETS) {
    return { error: `Cada ejercicio debe tener entre 1 y ${MAX_SETS} series.` };
  }
  if (
    values.usesWeights &&
    (!values.weightKg.trim() || !Number.isFinite(weightKg) || weightKg <= 0 || weightKg > MAX_WEIGHT_KG)
  ) {
    return { error: `Indica una carga mayor que 0 y hasta ${MAX_WEIGHT_KG} kg.` };
  }

  return {
    exercise: {
      name,
      sets,
      loadType: getLoadType(values.usesBodyweight, values.usesWeights),
      weightKg: values.usesWeights ? weightKg : null,
      photo: values.photo
    }
  };
}

/** Convierte un ejercicio guardado en los valores del formulario (para editarlo). */
export function exerciseToFormValues(exercise: RoutineExercise): ExerciseFormValues {
  return {
    name: exercise.name,
    sets: String(exercise.sets),
    weightKg: exercise.weightKg != null ? String(exercise.weightKg) : '',
    usesBodyweight: exercise.loadType === 'bodyweight' || exercise.loadType === 'both',
    usesWeights: exercise.loadType === 'weighted' || exercise.loadType === 'both',
    photo: exercise.photo ?? null
  };
}
