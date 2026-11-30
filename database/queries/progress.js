// Agregaciones e historial para la pantalla Progreso. Uso: node database/queries/progress.js
import assert from 'node:assert';
import { connect } from '../connect.js';

const OWNER = 'seed-camila.rojas';

// Una fila por serie realizada, solo del usuario con sesión.
const setsOfUser = [{ $match: { ownerId: OWNER } }, { $unwind: '$exercises' }, { $unwind: '$exercises.sets' }];
const volume = { $sum: { $multiply: ['$exercises.sets.reps', '$exercises.sets.weight'] } };

const { db, close } = await connect();
const workouts = db.collection('workouts');
try {
  // $lookup trae el nombre actual de la rutina desde routines.
  const byRoutine = await workouts.aggregate([
    ...setsOfUser,
    { $group: { _id: '$routineId', sesiones: { $addToSet: '$_id' }, series: { $sum: 1 }, volumenKg: volume } },
    { $lookup: { from: 'routines', localField: '_id', foreignField: '_id', as: 'rutina' } },
    { $project: { _id: 0, rutina: { $first: '$rutina.name' }, sesiones: { $size: '$sesiones' }, series: 1, volumenKg: 1 } },
    { $sort: { volumenKg: -1 } }
  ]).toArray();
  console.log('\n### 9. Progreso · volumen total por rutina ($match, $unwind, $group, $lookup)');
  byRoutine.forEach((row) => console.log(JSON.stringify(row)));
  assert.equal(byRoutine.length, 3);

  const evolution = await workouts.aggregate([
    ...setsOfUser,
    { $match: { 'exercises.name': 'Sentadillas' } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        pesoMaximoKg: { $max: '$exercises.sets.weight' },
        volumenKg: volume
      }
    },
    { $sort: { _id: 1 } }
  ]).toArray();
  console.log('\n### 10. Progreso · evolución de Sentadillas por día');
  evolution.forEach((row) => console.log(JSON.stringify(row)));
  assert.ok(evolution.length > 1);

  const history = await workouts
    .find({ ownerId: OWNER }, { projection: { _id: 0, routineName: 1, createdAt: 1 } })
    .sort({ createdAt: 1 })
    .toArray();
  console.log('\n### 11. Progreso · historial de entrenamientos por fecha');
  history.forEach((row) => console.log(JSON.stringify(row)));
  assert.equal(history.length, 10);
} finally {
  await close();
}
