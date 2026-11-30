// Crea los índices y compara explain() antes y después. Se puede repetir: primero los borra.
// Uso, después de seed/seed.js: node database/queries/indexes.js
import assert from 'node:assert';
import { connect } from '../connect.js';

const OWNER = 'seed-camila.rojas';

const indexes = [
  {
    collection: 'users',
    keys: { firebaseUid: 1 },
    options: { unique: true },
    query: 'Login y Perfil: usuario por uid',
    run: (c) => c.find({ firebaseUid: OWNER })
  },
  {
    collection: 'routines',
    keys: { ownerId: 1, updatedAt: -1 },
    options: {},
    query: 'Rutinas: lista del usuario, la más reciente primero',
    run: (c) => c.find({ ownerId: OWNER }).sort({ updatedAt: -1 })
  },
  {
    collection: 'workouts',
    keys: { ownerId: 1, createdAt: 1 },
    options: {},
    query: 'Progreso: entrenamientos del usuario por fecha',
    run: (c) => c.find({ ownerId: OWNER }).sort({ createdAt: 1 })
  }
];

/** Etapas del plan ganador, de la última a la primera (p. ej. SORT <- COLLSCAN). */
const stages = (plan) => (plan ? [plan.stage, ...stages(plan.inputStage)] : []);

async function explain(collection, run) {
  const { queryPlanner, executionStats } = await run(collection).explain('executionStats');
  const plan = queryPlanner.winningPlan;
  return {
    plan: stages(plan.queryPlan ?? plan).join(' <- '),
    devueltos: executionStats.nReturned,
    clavesRevisadas: executionStats.totalKeysExamined,
    documentosRevisados: executionStats.totalDocsExamined
  };
}

const { db, close } = await connect();
try {
  for (const { collection, keys, options, query, run } of indexes) {
    const c = db.collection(collection);
    for (const index of await c.indexes()) {
      if (index.name !== '_id_') await c.dropIndex(index.name);
    }

    const before = await explain(c, run);
    const name = await c.createIndex(keys, options);
    const after = await explain(c, run);

    console.log(`\n### ${collection} · ${name}${options.unique ? ' (único)' : ''} · ${query}`);
    console.log('antes:  ', JSON.stringify(before));
    console.log('después:', JSON.stringify(after));
    assert.match(before.plan, /COLLSCAN/);
    assert.doesNotMatch(after.plan, /COLLSCAN/);
    assert.equal(after.documentosRevisados, after.devueltos);
  }
} finally {
  await close();
}
