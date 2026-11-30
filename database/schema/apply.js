// Crea las colecciones (o las actualiza) con su validador. Se puede ejecutar varias veces.
// Uso, desde la raíz del repositorio: node database/schema/apply.js
import { connect, DB_NAME } from '../connect.js';
import { validators } from './validators.js';

const { db, close } = await connect();
try {
  const existing = (await db.listCollections().toArray()).map((c) => c.name);
  for (const [name, schema] of Object.entries(validators)) {
    const options = { validator: { $jsonSchema: schema }, validationLevel: 'strict', validationAction: 'error' };
    if (existing.includes(name)) await db.command({ collMod: name, ...options });
    else await db.createCollection(name, options);
    console.log(`Validación aplicada: ${DB_NAME}.${name}`);
  }
} finally {
  await close();
}
