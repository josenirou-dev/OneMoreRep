// Carga datos de prueba. Los _id son fijos y se usa replaceOne con upsert: repetirlo no duplica.
// Uso, después de schema/apply.js: node database/seed/seed.js
import assert from 'node:assert';
import { connect, ObjectId } from '../connect.js';

const id = (prefix, n) => new ObjectId(prefix + String(n).padStart(22, '0'));
const day = (n, hour = 12) => new Date(Date.UTC(2026, 10, n, hour)); // noviembre de 2026

const people = [
  'Camila Rojas', 'Matías Soto', 'Valentina Muñoz', 'Benjamín Díaz', 'Antonia Pérez', 'Vicente Contreras',
  'Florencia Silva', 'Joaquín Martínez', 'Isidora Sepúlveda', 'Tomás Morales', 'Javiera Fuentes', 'Diego Araya'
];
const slug = (name) => name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(' ', '.');

const users = people.map((displayName, i) => ({
  _id: id('a1', i + 1),
  firebaseUid: `seed-${slug(displayName)}`,
  email: `${slug(displayName)}@example.com`,
  displayName,
  createdAt: day(1 + i),
  updatedAt: day(1 + i)
}));

// [nombre, series, carga en kg (null = peso corporal), repeticiones, imageKey]
const ex = (name, sets, kg, reps, imageKey = null) => ({ name, sets, kg, reps, imageKey });

// [índice del usuario, nombre de la rutina, ejercicios]
const plans = [
  [0, 'Tren inferior', [ex('Sentadillas', 4, 40, 10, 'squats'), ex('Peso muerto', 3, 50, 8, 'deadlift'), ex('Zancadas', 3, 12, 12, 'lunges')]],
  [0, 'Tren superior', [ex('Press de banca', 4, 30, 8), ex('Remo con barra', 3, 35, 10, 'rows'), ex('Flexiones', 3, null, 12, 'pushups')]],
  [0, 'Core', [ex('Plancha', 3, null, 1, 'plank'), ex('Elevación de piernas', 3, null, 15)]],
  [1, 'Empuje', [ex('Press de banca', 4, 60, 8), ex('Press militar', 3, 35, 10), ex('Fondos', 3, null, 10)]],
  [1, 'Tirón', [ex('Dominadas', 4, null, 6), ex('Remo con barra', 4, 55, 8, 'rows'), ex('Curl de bíceps', 3, 12.5, 12)]],
  [2, 'Cuerpo completo', [ex('Sentadillas', 3, 30, 12, 'squats'), ex('Flexiones', 3, null, 10, 'pushups'), ex('Plancha', 3, null, 1, 'plank')]],
  [3, 'Fuerza base', [ex('Sentadillas', 5, 80, 5, 'squats'), ex('Press de banca', 5, 65, 5), ex('Peso muerto', 3, 100, 5, 'deadlift')]],
  [4, 'Piernas y glúteos', [ex('Hip thrust', 4, 60, 10), ex('Zancadas', 3, 10, 12, 'lunges'), ex('Sentadilla búlgara', 3, 8, 10)]],
  [5, 'Espalda', [ex('Jalón al pecho', 4, 45, 10), ex('Remo en polea', 3, 40, 12, 'rows')]],
  [6, 'En casa sin equipo', [ex('Flexiones', 4, null, 12, 'pushups'), ex('Sentadillas', 4, null, 20, 'squats'), ex('Zancadas', 3, null, 12, 'lunges')]],
  [7, 'Hombros', [ex('Press militar', 4, 30, 10), ex('Elevaciones laterales', 3, 7.5, 15)]],
  [8, 'Acondicionamiento', [ex('Burpees', 4, null, 12), ex('Plancha', 3, null, 1, 'plank')]],
  [9, 'Pecho y tríceps', [ex('Press inclinado', 4, 22.5, 10), ex('Extensión de tríceps', 3, 20, 12)]],
  [10, 'Glúteos', [ex('Hip thrust', 4, 50, 12), ex('Peso muerto rumano', 3, 40, 10, 'deadlift')]],
  [11, 'Brazos', [ex('Curl martillo', 3, 10, 12), ex('Fondos en banco', 3, null, 15)]]
];

const routines = plans.map(([userIndex, name, exercises], i) => ({
  _id: id('b1', i + 1),
  ownerId: users[userIndex].firebaseUid,
  name,
  exercises: exercises.map((e) => ({
    name: e.name,
    imageKey: e.imageKey,
    loadType: e.kg === null ? 'bodyweight' : 'weighted',
    weightKg: e.kg,
    sets: e.sets
  })),
  createdAt: day(13 + (i % 5)),
  updatedAt: day(13 + (i % 5), 13 + (i % 8))
}));

// 24 entrenamientos: el primer usuario repite sus 3 rutinas para que Progreso muestre evolución.
const sessions = [0, 1, 2, 0, 1, 2, 0, 1, 0, 3, 4, 3, 5, 6, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0];

const workouts = sessions.map((planIndex, i) => {
  const routine = routines[planIndex];
  const done = day(18 + Math.floor(i / 2), i % 2 ? 22 : 11);
  const previous = sessions.slice(0, i).filter((p) => p === planIndex).length;
  return {
    _id: id('c1', i + 1),
    ownerId: routine.ownerId,
    routineId: routine._id,
    routineName: routine.name,
    exercises: plans[planIndex][2].map((e) => ({
      name: e.name,
      imageKey: e.imageKey,
      // Cada repetición de la rutina sube 2,5 kg; la última serie pierde una repetición.
      sets: Array.from({ length: e.sets }, (_, s) => ({
        reps: Math.max(1, e.reps - (s === e.sets - 1 ? 1 : 0)),
        weight: e.kg === null ? 0 : e.kg + previous * 2.5
      }))
    })),
    createdAt: done,
    updatedAt: done
  };
});

const { db, close } = await connect();
try {
  for (const [name, docs] of Object.entries({ users, routines, workouts })) {
    const result = await db.collection(name).bulkWrite(
      docs.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } }))
    );
    const total = await db.collection(name).countDocuments();
    console.log(`${name}: ${result.upsertedCount} nuevos, ${result.matchedCount} ya existían, total ${total}`);
  }

  // Comprobación: ninguna referencia queda huérfana.
  const owners = await db.collection('users').distinct('firebaseUid');
  assert.equal(await db.collection('routines').countDocuments({ ownerId: { $nin: owners } }), 0);
  for (const w of await db.collection('workouts').find().toArray()) {
    const routine = await db.collection('routines').findOne({ _id: w.routineId, ownerId: w.ownerId });
    assert.ok(routine, `workout ${w._id} sin rutina del mismo usuario`);
  }
  console.log('Relaciones verificadas: sin referencias huérfanas.');
} finally {
  await close();
}
