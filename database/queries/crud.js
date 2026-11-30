// Consultas de cada pantalla. Se puede repetir: lo que crea, lo elimina al final.
// Uso, después de seed/seed.js: node database/queries/crud.js
import assert from 'node:assert';
import { connect, ObjectId } from '../connect.js';

const OWNER = 'seed-camila.rojas'; // en la app es el uid de Firebase de la sesión
const NEW_USER = 'seed-sofia.vera';
const NEW_ROUTINE = new ObjectId('d10000000000000000000001');

const show = (title, result) => console.log(`\n### ${title}\n${JSON.stringify(result)}`);

const { db, close } = await connect();
const users = db.collection('users');
const routines = db.collection('routines');
try {
  // Limpieza por si una ejecución anterior quedó a medias.
  await users.deleteOne({ firebaseUid: NEW_USER });
  await routines.deleteOne({ _id: NEW_ROUTINE });

  const now = new Date();
  const { insertedId } = await users.insertOne({
    firebaseUid: NEW_USER, email: 'sofia.vera@example.com', displayName: 'Sofía Vera', createdAt: now, updatedAt: now
  });
  show('1. Registro · crear usuario', { insertedId });

  show('2. Login y Perfil · leer usuario por uid',
    await users.findOne({ firebaseUid: OWNER }, { projection: { _id: 0, displayName: 1, email: 1 } }));

  const list = await routines
    .find({ ownerId: OWNER }, { projection: { name: 1, updatedAt: 1 } })
    .sort({ updatedAt: -1 })
    .toArray();
  show('3. Rutinas · listar las del usuario, la más reciente primero', list);
  assert.equal(list.length, 3);

  show('4. Rutinas · filtrar las que tienen ejercicios con 20 kg o más, por nombre',
    await routines
      .find({ ownerId: OWNER, 'exercises.weightKg': { $gte: 20 } }, { projection: { _id: 0, name: 1 } })
      .sort({ name: 1 })
      .toArray());

  show('5. Rutinas (editar) · detalle por id',
    await routines.findOne({ _id: list[0]._id, ownerId: OWNER }, { projection: { createdAt: 0, updatedAt: 0 } }));

  await routines.insertOne({
    _id: NEW_ROUTINE,
    ownerId: OWNER,
    name: 'Espalda y bíceps',
    exercises: [{ name: 'Remo con barra', imageKey: 'rows', loadType: 'weighted', weightKg: 30, sets: 4 }],
    createdAt: now,
    updatedAt: now
  });
  show('6. Rutinas · crear rutina', await routines.findOne({ _id: NEW_ROUTINE }, { projection: { name: 1, exercises: 1 } }));

  const updated = await routines.findOneAndUpdate(
    { _id: NEW_ROUTINE, ownerId: OWNER },
    { $set: { name: 'Espalda pesada', 'exercises.0.weightKg': 35, updatedAt: new Date() } },
    { returnDocument: 'after', projection: { name: 1, exercises: 1 } }
  );
  show('7. Rutinas · actualizar rutina', updated);
  assert.equal(updated.exercises[0].weightKg, 35);

  const deleted = await routines.deleteOne({ _id: NEW_ROUTINE, ownerId: OWNER });
  show('8. Rutinas · eliminar rutina', deleted);
  assert.equal(deleted.deletedCount, 1);

  await users.deleteOne({ firebaseUid: NEW_USER });
} finally {
  await close();
}
