# Guion de defensa: Avance N°2 (60 pts, ~15 min)

Conversación individual en tu puesto, con la app en el teléfono, el código abierto y la base visible. Sin apuntes ni presentación. 3 min de demostración, 10 de preguntas y 2 de cambio en vivo.

## 0. Antes de que llegue el docente

- Backend corriendo (`cd backend`, `npm run dev`) y `http://localhost:3000/health` responde `connected`.
- Tu IP actual agregada en Atlas (*Network Access*). La IP del PC en `frontend/.env` (`EXPO_PUBLIC_API_URL`).
- Expo Go en la app, sesión cerrada. Mismo Wi-Fi que el PC.
- Abiertos: `rutinas.tsx`, `lib/api.ts`, `backend/src/routes/routines.js`, `backend/src/models/routine.js`, `database/schema/validators.js`.
- Atlas o Compass abierto en `routines`.
- No actualizar Expo ni dependencias.

## 1. Demostración (3 min)

1. Login. Pestaña **Rutinas**: lista con datos reales.
2. **Crear rutina**: nombre, luego agregar un ejercicio con **Tomar foto** (aceptar permiso, la foto se ve en el formulario) y guardar. Aparece la tarjeta con la foto del ejercicio sin reiniciar.
3. **Atlas**: refrescar `routines` y mostrar el documento nuevo con `ownerId` y `exercises`, y dentro de cada ejercicio el campo `photo`.
4. Editar y eliminar una rutina.
5. Mostrar el rechazo de un dato inválido: `node database/schema/test-invalid.js`.

Frase de apertura: "La app guarda mis rutinas de gimnasio en MongoDB Atlas a través de mi API, y cada ejercicio puede tener una foto sacada con la cámara."

## 2. Preguntas

### Integración frontend-backend (15 pts)

- **Recorrido de un dato:** `rutinas.tsx` (`handleSaveRoutine`) → `lib/api.ts` (`createRoutine`, `fetch` con el token) → `routes/routines.js` (POST) → `models/routine.js` (Mongoose) → Atlas → respuesta JSON → `setRoutines` → `FlatList` → `RoutineCard`.
- **Servicio vs componente:** el servicio (`api.ts`) hace la petición; el componente solo llama a la función y maneja el estado.
- **Carga y error:** `isLoading` (spinner y pull-to-refresh), `errorMessage` (se muestra en pantalla) y estado vacío en `ListEmptyComponent`.
- **Sin conexión:** el `fetch` falla, entra al `catch`, se muestra el error y se puede reintentar deslizando. La app no se cierra.
- **Cómo sabe el servidor de quién es la rutina:** el token de Firebase → `requireAuth` → `request.userId` → `ownerId`.

### Modelo de datos (15 pts)

- **Colecciones:** `users`, `routines`, `workouts`.
- **Embeber vs referenciar:** `exercises` va embebido en `routines` porque la pantalla siempre los lee juntos. `workouts` referencia `routineId` porque es un registro que se repite muchas veces.
- **Tipos:** `_id` ObjectId, `ownerId` string (uid de Firebase), `name` string, `exercises` array, `sets` entero, `weightKg` número o null, `exercises[].photo` string (data URI) o null, `createdAt` y `updatedAt` son Date.
- **Índice:** `routines { ownerId: 1, updatedAt: -1 }` para la lista (filtra por dueño y ordena por fecha). Mostrar el `explain` en `docs/img/indices-explain.png`.
- **Por qué no SQL:** una rutina es un documento; en SQL serían dos tablas con `JOIN`.
- **Debilidad que conviene admitir:** la foto de cada ejercicio está en base64 dentro del documento (la app la achica a 480 px, unos pocos KB). Con muchas fotos conviene Firebase Storage y guardar solo la URL.

### Seguridad y validación (10 pts)

- **Tres capas:** formulario (nombre obligatorio), servidor (`routes/routines.js` y esquema Mongoose) y base (`$jsonSchema` en `validators.js`).
- **Demostrar el rechazo:** `node database/schema/test-invalid.js` (error 121).
- **Credenciales:** `.env` y `firebase-service-account.json` en `.gitignore`; el repo solo tiene `.env.example`. `MONGODB_URI` está solo en el backend.
- **`EXPO_PUBLIC_`:** todo lo que lleva ese prefijo queda dentro de la app y cualquiera puede leerlo. Por eso ahí solo van la URL de la API y la config web de Firebase (pública por diseño). Los secretos no.

### Funcionalidad nativa (10 pts)

- **Qué:** cámara y galería con `expo-image-picker`, en el formulario de cada ejercicio (`pickPhoto` en `lib/pick-photo.ts`, usada por `exercise-form.tsx`).
- **Permisos:** `requestCameraPermissionsAsync` y `requestMediaLibraryPermissionsAsync` al tocar el botón. Los textos están en el plugin de `app.json`.
- **Si los rechazo:** se muestra un aviso, no se rompe y el ejercicio se guarda igual sin foto (es opcional).
- **Cómo se guarda:** se achica con `expo-image-manipulator` (480 px, JPEG 0,6, `base64: true`), se arma `data:image/jpeg;base64,...`, viaja en el POST dentro del ejercicio y queda en `exercises[].photo`. Se muestra con `<Image source={{ uri: exercise.photo }}>`.

## 3. Cambio en vivo (2 min, 10 pts)

Practica estos, cronometrados:

- **Campo nuevo** (por ejemplo `notes`): `models/routine.js`, `validators.js`, `routes/routines.js` (validar y guardar en POST y PUT), `lib/api.ts` (tipo y parámetro), `rutinas.tsx` (input, estado y envío) y `routine-card.tsx` (mostrarlo). Después `node database/schema/apply.js` y comprobar en Atlas.
- **Orden de la lista:** `.sort({ updatedAt: -1 })` en el GET de `routes/routines.js`.
- **Dato nuevo en la tarjeta:** `routine-card.tsx`, por ejemplo la fecha de `updatedAt`.

Si la app no se ejecuta, esta dimensión cuenta como Insuficiente.

## Riesgos

- Si la defensa saca menos de 24/60, el producto se limita a la mitad.
- -10 si la app no corre en Expo Go con SDK 58.
- La API debe estar encendida durante la defensa.
- Cuenta qué usaste de IA y qué corregiste: está en la bitácora (Avance N°2, apartado 6).
