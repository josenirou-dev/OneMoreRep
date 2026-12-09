// Prueba que MongoDB rechaza documentos inválidos. No deja datos en la base.
// Uso, después de apply.js: node database/schema/test-invalid.js
import assert from 'node:assert';
import { connect } from '../connect.js';

const now = new Date();
const stamps = { createdAt: now, updatedAt: now };

const cases = {
  users: { firebaseUid: 'uid-rechazado', email: 'correo-sin-arroba', displayName: 'Camila Rojas', ...stamps },
  routines: {
    ownerId: 'uid-rechazado',
    name: 'Piernas',
    exercises: [{ name: 'Sentadillas', loadType: 'elastico', sets: 50 }], // tipo no permitido y sobre 30 series
    ...stamps
  },
  'routines (foto)': {
    ownerId: 'uid-rechazado',
    name: 'Piernas',
    exercises: [{ name: 'Sentadillas', sets: 3, photo: 123 }], // la foto del ejercicio debe ser texto (data URI) o null
    ...stamps
  },
  workouts: {
    ownerId: 'uid-rechazado',
    routineId: 'no-es-un-objectid',
    routineName: 'Piernas',
    exercises: [{ name: 'Sentadillas', sets: [{ reps: 0, weight: -5 }] }],
    ...stamps
  }
};

const { db, close } = await connect();
try {
  for (const [name, invalid] of Object.entries(cases)) {
    const collection = db.collection(name.split(' ')[0]);
    let rejection;
    try {
      const { insertedId } = await collection.insertOne({ ...invalid });
      await collection.deleteOne({ _id: insertedId });
    } catch (error) {
      rejection = error;
    }
    assert.equal(rejection?.code, 121, `${name}: se esperaba un rechazo por validación`);

    console.log(`\n--- ${name}: inserción inválida RECHAZADA (error 121) ---`);
    console.log('Documento:', JSON.stringify(invalid));
    console.log('Motivo:', JSON.stringify(rejection.errInfo.details.schemaRulesNotSatisfied));
  }
} finally {
  await close();
}
