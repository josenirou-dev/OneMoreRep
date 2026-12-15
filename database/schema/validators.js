// Validadores $jsonSchema: los aplica MongoDB, aunque la escritura no pase por Mongoose.
// Deben coincidir con los modelos de backend/src/models/.
const imageKey = { enum: ['pushups', 'squats', 'lunges', 'plank', 'rows', 'deadlift', null] };
const text = (maxLength) => ({ bsonType: 'string', minLength: 1, maxLength });
const integer = (minimum, maximum) => ({ bsonType: 'int', minimum, maximum });
const kilos = { bsonType: ['int', 'long', 'double'], minimum: 0, maximum: 9999 };
const date = { bsonType: 'date' };

const object = (required, properties) => ({
  bsonType: 'object',
  required,
  additionalProperties: false,
  properties
});

/** Documento raíz: agrega los campos que MongoDB y Mongoose ponen solos. */
const document = (required, properties) =>
  object([...required, 'createdAt', 'updatedAt'], {
    _id: { bsonType: 'objectId' },
    __v: { bsonType: 'int' },
    createdAt: date,
    updatedAt: date,
    ...properties
  });

export const validators = {
  users: document(['firebaseUid', 'email', 'displayName'], {
    firebaseUid: text(128),
    email: { bsonType: 'string', maxLength: 254, pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
    displayName: text(80),
    heightCm: { bsonType: ['int', 'null'], minimum: 100, maximum: 250 },
    weightKg: { bsonType: ['int', 'long', 'double', 'null'], minimum: 20, maximum: 400 },
    goal: { enum: ['muscle', 'fat', 'maintain', 'strength', null] },
    level: { enum: ['beginner', 'intermediate', 'advanced', null] },
    weeklyDays: { bsonType: ['int', 'null'], minimum: 1, maximum: 7 }
  }),

  routines: document(['ownerId', 'name', 'exercises'], {
    ownerId: text(128),
    name: text(80),
    exercises: {
      bsonType: 'array',
      maxItems: 20,
      items: object(['name', 'sets'], {
        name: text(80),
        imageKey,
        loadType: { enum: ['bodyweight', 'weighted', 'both', null] },
        weightKg: { ...kilos, bsonType: [...kilos.bsonType, 'null'] },
        sets: integer(1, 30),
        photo: { bsonType: ['string', 'null'], maxLength: 150000 }
      })
    }
  }),

  workouts: document(['ownerId', 'routineId', 'routineName', 'exercises'], {
    ownerId: text(128),
    routineId: { bsonType: 'objectId' },
    routineName: text(80),
    exercises: {
      bsonType: 'array',
      maxItems: 20,
      items: object(['name', 'sets'], {
        name: text(80),
        imageKey,
        sets: {
          bsonType: 'array',
          minItems: 1,
          maxItems: 30,
          items: object(['reps', 'weight'], { reps: integer(1, 999), weight: kilos })
        }
      })
    }
  })
};
