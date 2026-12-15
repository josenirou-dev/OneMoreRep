export type RoutineExercise = {
  name: string;
  imageKey: string | null;
  sets: number;
  loadType?: 'bodyweight' | 'weighted' | 'both' | null;
  weightKg?: number | null;
  /** Foto opcional del ejercicio: data URI JPEG. */
  photo?: string | null;
};

export type Routine = {
  _id: string;
  name: string;
  exercises: RoutineExercise[];
  createdAt: string;
  updatedAt: string;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL;

async function request<T>(
  path: string,
  idToken: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error('Configura EXPO_PUBLIC_API_URL en frontend/.env.');
  }

  const response = await fetch(`${API_URL.replace(/\/$/, '')}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      ...options.headers
    }
  });

  const result: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof result === 'object' &&
      result !== null &&
      'error' in result &&
      typeof result.error === 'string'
        ? result.error
        : `La solicitud falló (${response.status}).`;
    throw new Error(message);
  }

  return result as T;
}

export function getRoutines(idToken: string) {
  return request<Routine[]>('/api/routines', idToken);
}

export function createRoutine(
  idToken: string,
  name: string,
  exercises: RoutineExercise[]
) {
  return request<Routine>('/api/routines', idToken, {
    method: 'POST',
    body: JSON.stringify({ name, exercises })
  });
}

export function updateRoutine(
  idToken: string,
  routineId: string,
  name: string,
  exercises: RoutineExercise[]
) {
  return request<Routine>(`/api/routines/${routineId}`, idToken, {
    method: 'PUT',
    body: JSON.stringify({ name, exercises })
  });
}

export function deleteRoutine(idToken: string, routineId: string) {
  return request<{ message: string }>(`/api/routines/${routineId}`, idToken, {
    method: 'DELETE'
  });
}

export type WorkoutSet = { reps: number; weight: number };

export type Workout = {
  _id: string;
  routineId: string;
  routineName: string;
  exercises: { name: string; sets: WorkoutSet[] }[];
  createdAt: string;
};

/** Último entrenamiento de la rutina, o null si nunca se hizo. */
export function getLastWorkout(idToken: string, routineId: string) {
  return request<Workout | null>(`/api/routines/${routineId}/workouts/last`, idToken);
}

/** Guarda un entrenamiento terminado: una lista de series (reps y peso) por ejercicio, en el orden de la rutina. */
export function createWorkout(
  idToken: string,
  routineId: string,
  exercises: { sets: WorkoutSet[] }[]
) {
  return request<Workout>(`/api/routines/${routineId}/workouts`, idToken, {
    method: 'POST',
    body: JSON.stringify({ exercises })
  });
}

/** Historial de entrenamientos del usuario, del más reciente al más antiguo. */
export function getWorkouts(idToken: string) {
  return request<Workout[]>('/api/workouts', idToken);
}

export type Goal = 'muscle' | 'fat' | 'maintain' | 'strength';
export type Level = 'beginner' | 'intermediate' | 'advanced';

/** Datos del perfil deportivo. Todo es opcional (null) salvo el nombre al guardar. */
export type Profile = {
  displayName: string | null;
  heightCm: number | null;
  weightKg: number | null;
  goal: Goal | null;
  level: Level | null;
  weeklyDays: number | null;
};

export function getProfile(idToken: string) {
  return request<Profile>('/api/profile', idToken);
}

export function saveProfile(idToken: string, profile: Profile) {
  return request<Profile>('/api/profile', idToken, { method: 'PUT', body: JSON.stringify(profile) });
}
