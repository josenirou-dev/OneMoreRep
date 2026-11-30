# OneMoreRep: avance de la base de datos NoSQL

Trabajo 3, Bases de Datos Avanzadas.

OneMoreRep es una app móvil para crear rutinas de gimnasio y seguir el progreso. Pantallas actuales: Registro, Login, Rutinas, Progreso y Perfil.

## 1. Motor elegido y justificación

**MongoDB (Atlas).** La autenticación sigue en Firebase; MongoDB guarda los datos de la app.

- **Forma de los datos:** una rutina es un nombre con una lista de ejercicios, y cada ejercicio tiene campos que no siempre aplican (`weightKg` es `null` con peso corporal). Es naturalmente un documento.
- **Consulta más frecuente:** la pantalla **Rutinas** muestra las rutinas de un usuario con sus ejercicios. En MongoDB es una sola lectura de `routines`.
- **Comparación con una base relacional:** en SQL harían falta tablas `rutinas` y `ejercicios_de_rutina` unidas con un `JOIN`, y un entrenamiento necesitaría además una tabla de series. Guardar una rutina editada implicaría actualizar varias filas en una transacción; aquí se actualiza un documento, y esa operación es atómica.
- **Progreso:** las agregaciones permiten calcular volumen y evolución desde las series embebidas.
- **Límites:** MongoDB no garantiza las referencias entre colecciones como una clave foránea; lo debe cuidar la aplicación. La app no necesita hoy tiempo real ni funciona sin conexión.

## 2. Modelo de datos

```mermaid
erDiagram
    users ||--o{ routines : "firebaseUid = ownerId"
    users ||--o{ workouts : "firebaseUid = ownerId"
    routines ||--o{ workouts : "_id = routineId"

    users {
        ObjectId _id
        string firebaseUid "único"
        string email
        string displayName
        date createdAt
        date updatedAt
    }
    routines {
        ObjectId _id
        string ownerId
        string name
        array exercises "embebido, máximo 20"
        date createdAt
        date updatedAt
    }
    workouts {
        ObjectId _id
        string ownerId
        ObjectId routineId
        string routineName
        array exercises "embebido, con sus series"
        date createdAt
        date updatedAt
    }
```

### `users`

```js
{
  _id: ObjectId("a10000000000000000000001"),
  firebaseUid: "seed-camila.rojas",      // string, único
  email: "camila.rojas@example.com",     // string con formato de correo
  displayName: "Camila Rojas",           // string, 1 a 80
  createdAt: ISODate("2026-11-01T12:00:00Z"),
  updatedAt: ISODate("2026-11-01T12:00:00Z")
}
```

### `routines`

```js
{
  _id: ObjectId("b10000000000000000000001"),
  ownerId: "seed-camila.rojas",          // string
  name: "Tren inferior",                 // string, 1 a 80
  exercises: [                           // array, máximo 20
    {
      name: "Sentadillas",               // string
      imageKey: "squats",                // valor de una lista o null
      loadType: "weighted",              // bodyweight | weighted | both | null
      weightKg: 40,                      // número 0 a 9999 o null
      sets: 4                            // entero 1 a 30
    }
  ],
  createdAt: ISODate("2026-11-13T12:00:00Z"),
  updatedAt: ISODate("2026-11-13T13:00:00Z")
}
```

### `workouts`

```js
{
  _id: ObjectId("c10000000000000000000001"),
  ownerId: "seed-camila.rojas",
  routineId: ObjectId("b10000000000000000000001"),  // referencia a routines
  routineName: "Tren inferior",                     // copia del nombre al entrenar
  exercises: [
    {
      name: "Sentadillas",
      imageKey: "squats",
      sets: [
        { reps: 10, weight: 40 },                   // reps entero 1 a 999, weight 0 a 9999
        { reps: 9, weight: 40 }
      ]
    }
  ],
  createdAt: ISODate("2026-11-18T11:00:00Z"),
  updatedAt: ISODate("2026-11-18T11:00:00Z")
}
```

### Módulo futuro: `exercises`

Catálogo de ejercicios (nombre, grupo muscular, imagen). No se crea todavía porque ninguna pantalla lee un catálogo: el usuario escribe el nombre del ejercicio.

### Validación

Las tres colecciones tienen un validador `$jsonSchema` aplicado en la base ([validators.js](../database/schema/validators.js)): campos obligatorios, tipos, rangos, valores permitidos y sin campos extra. Funciona aunque la escritura no pase por Mongoose. El backend además usa modelos Mongoose ([models](../backend/src/models/)).

Intentos de inserción inválidos rechazados (error 121):

![Inserciones inválidas rechazadas](img/validacion-rechazo.png)

La misma prueba ejecutada en la terminal del equipo:

![Rechazo en la terminal](img/validacion-rechazo-terminal.png)

### Datos de prueba

[seed.js](../database/seed/seed.js) carga 12 usuarios, 15 rutinas y 24 entrenamientos relacionados. Usa `_id` fijos y `replaceOne` con `upsert`, así que repetirlo no duplica. Las cuentas son ficticias y no existen en Firebase.

![Dos ejecuciones del seed sin duplicar](img/seed-conteos.png)

![Colecciones en Atlas](img/datos-atlas.png)

## 3. Decisiones de modelado

| Dato | Decisión | Motivo |
|---|---|---|
| Ejercicios de una rutina | Embebidos | Se leen y se guardan siempre junto con la rutina; máximo 20 |
| Series de un entrenamiento | Embebidas | Solo tienen sentido dentro de ese entrenamiento y son pocas (máximo 30 por ejercicio) |
| Rutinas de un usuario | Referencia (`ownerId`) | Crecen sin límite fijo y se consultan sin necesitar el perfil |
| Entrenamientos | Colección aparte, referencia a `routineId` | Crecen con cada sesión; embebidos harían crecer sin límite la rutina |
| `routineName` en `workouts` | Copia | El historial debe seguir legible si la rutina cambia de nombre o se elimina |
| `ownerId` | uid de Firebase | La API ya lo obtiene del token; no hace falta buscar al usuario para filtrar sus datos |

## 4. Consultas

Código completo en [crud.js](../database/queries/crud.js) y [progress.js](../database/queries/progress.js). Cada consulta indica la pantalla para la que está pensada. Hoy la app solo usa MongoDB en Rutinas (listar, crear, actualizar y eliminar, mediante la API). Registro, Login y Perfil leen los datos de Firebase; al editar se usan los datos ya cargados en la lista; el filtro y Progreso aún no están implementados.

| # | Consulta | Pantalla |
|---|---|---|
| 1 | `users.insertOne(usuario)` | Registro |
| 2 | `users.findOne({ firebaseUid })` | Login y Perfil |
| 3 | `routines.find({ ownerId }).sort({ updatedAt: -1 })` | Rutinas: lista |
| 4 | `routines.find({ ownerId, 'exercises.weightKg': { $gte: 20 } }).sort({ name: 1 })` | Rutinas: filtro |
| 5 | `routines.findOne({ _id, ownerId })` | Rutinas: detalle al editar |
| 6 | `routines.insertOne(rutina)` | Rutinas: crear |
| 7 | `routines.findOneAndUpdate({ _id, ownerId }, { $set })` | Rutinas: guardar cambios |
| 8 | `routines.deleteOne({ _id, ownerId })` | Rutinas: eliminar |
| 9 | Agregación `$match`, `$unwind`, `$group`, `$lookup`, `$sort`: volumen por rutina | Progreso |
| 10 | Agregación `$match`, `$unwind`, `$group`, `$sort`: peso máximo y volumen por día | Progreso |
| 11 | `workouts.find({ ownerId }).sort({ createdAt: 1 })` | Progreso: historial |

Toda consulta sobre rutinas incluye `ownerId`, así un usuario no puede leer ni modificar las de otro.

Resultados de las consultas 1 a 8:

![Resultados CRUD](img/consultas-crud.png)

Resultados de las consultas 9 a 11:

![Resultados de Progreso](img/consultas-progreso.png)

## 5. Índices

Se crean con [indexes.js](../database/queries/indexes.js), que mide con `explain('executionStats')` antes y después.

| Índice | Consulta que acelera | Documentos revisados | Plan |
|---|---|---|---|
| `users { firebaseUid: 1 }`, único | 2 (Login y Perfil) | 12 → 1 | `COLLSCAN` → `EXPRESS_IXSCAN` |
| `routines { ownerId: 1, updatedAt: -1 }` | 3 (lista de Rutinas) | 15 → 3 | `SORT` + `COLLSCAN` → `IXSCAN` + `FETCH` |
| `workouts { ownerId: 1, createdAt: 1 }` | 11 (historial de Progreso) | 24 → 10 | `SORT` + `COLLSCAN` → `IXSCAN` + `FETCH` |

En los índices compuestos `ownerId` va primero porque se filtra por igualdad, y la fecha después para entregar el resultado ya ordenado. El índice único además impide usuarios repetidos. El índice de `workouts` se midió con la consulta 11; las agregaciones 9 y 10 no se midieron.

![explain antes y después](img/indices-explain.png)

## 6. Cómo ejecutarlo

Requisitos: Node.js 22 o superior y un cluster de MongoDB Atlas (o MongoDB local).

1. Clonar el repositorio e instalar las dependencias del backend:
   ```bash
   git clone https://github.com/josenirou-dev/OneMoreRep.git
   cd OneMoreRep
   cd backend
   npm install
   cd ..
   ```
2. Copiar `backend/.env.example` como `backend/.env` y completar `MONGODB_URI`. En Atlas, autorizar la IP del equipo. Para estos scripts no se necesita la clave de Firebase.
3. Desde la raíz del repositorio, en este orden:
   ```bash
   node database/schema/apply.js         # crea las colecciones con su validación
   node database/schema/test-invalid.js  # muestra los rechazos
   node database/seed/seed.js            # carga los datos de prueba
   node database/queries/crud.js         # consultas 1 a 8
   node database/queries/progress.js     # consultas 9 a 11
   node database/queries/indexes.js      # índices y explain
   ```

Los scripts usan la base `onemorerep_t3`, separada de la que usa la app. Todos se pueden repetir.

Si aparece un error `querySrv` al conectar, usar en `MONGODB_URI` la cadena de conexión estándar (`mongodb://`) en lugar de `mongodb+srv://`.

## 7. Uso de IA generativa

**Herramienta:** Claude Code (modelo Claude Sonnet 5.5).

**En qué se usó:** análisis de la rúbrica y de los modelos existentes; escritura y ejecución de la colección `users`, los scripts de `database/`, las imágenes de salida de los scripts (con Playwright) y este informe. Los modelos `routines` y `workouts` y la API ya existían antes de este trabajo; según la [bitácora del proyecto](bitacora.md), el backend y la base de datos se hicieron con GitHub Copilot.

### Prompts principales

| # | Prompt | Captura |
|---|---|---|
| 1 | "Analiza mis modelos de Mongoose y mis pantallas. Crea la colección users y propón si conviene una colección exercises. Explícame los cambios" | [prompt](img/ia-01-modelo.png), [respuesta](img/ia-01-modelo-respuesta.png) |
| 2 | "Crea database/schema/ con la validación de todas las colecciones (obligatorios, tipos y valores permitidos) y un script que muestre una inserción inválida rechazada. Ejecútalo sobre la base onemorerep_t3." | [prompt](img/ia-02-validacion.png) |
| 3 | "Crea database/seed/ con al menos 10 documentos realistas por colección, relacionados entre sí, que se pueda ejecutar varias veces sin duplicar. Ejecútalo dos veces y muéstrame los conteos." | [prompt](img/ia-03-seed.png) |
| 4 | "Crea database/queries/ con una consulta por cada pantalla de la app: listar, detalle por id, crear, actualizar y eliminar, con filtros y orden, más una agregación para Progreso. Ejecútalas y muestra cada resultado." | [prompt](img/ia-04-consultas.png), [respuesta](img/ia-04-consultas-respuesta.png) |
| 5 | "Crea al menos 2 índices justificados por mis consultas y muestra explain() antes y después de crearlos." | [prompt](img/ia-05-indices.png), [respuesta](img/ia-05-indices-respuesta.png) |
| 6 | "Crea docs/bd-nosql.md con los 7 apartados de la rúbrica del Trabajo 3, con diagrama, justificación de MongoDB frente a una base relacional y las capturas de docs/img/. En el uso de IA, declara solo lo que realmente pasó en esta conversación." | [prompt](img/ia-06-informe.png), [respuesta](img/ia-06-informe-respuesta.png) |
| 7 | "Revisa todo el avance contra la rúbrica, ejecuta los pasos del informe desde cero y dime qué errores encontraste y cómo los corregiste." | |

### Qué se revisó y corrigió

- **Comando de instalación erróneo:** el informe decía `npm install --prefix backend`. Al ejecutar los pasos en una copia limpia no instaló las dependencias y todos los scripts fallaron (`Cannot find module 'mongoose'`). Se cambió por `cd backend` y `npm install`.
- **Índice sin consulta:** el índice de `workouts` se justificaba con una consulta que no estaba en la lista. Se agregó la consulta 11.
- **Pantallas:** el informe daba a entender que Registro, Login y Perfil usaban MongoDB. Se aclaró qué usa hoy la app.
- **Enteros sin validar:** al revisar los modelos de Mongoose, la IA encontró que aceptaban series o repeticiones decimales. El validador `$jsonSchema` exige enteros (`bsonType: "int"`). Los modelos del backend no se modificaron.
- **API obsoleta:** la prueba inicial del modelo `users` usó `validateSync()` y Mongoose avisó que está obsoleta. Los scripts entregados no la usan; el rechazo se prueba directamente contra la base.
- **Catálogo `exercises`:** se pidió evaluarlo y se decidió no crearlo, porque ninguna pantalla lo lee.
- **Conexión:** la IA advirtió que `mongodb+srv://` podía fallar en este equipo. Al ejecutar los scripts la conexión funcionó, y quedó solo como nota en el apartado 6.
- **Alcance real de la app:** se dejó indicado que el filtro y Progreso aún no están implementados en las pantallas.
