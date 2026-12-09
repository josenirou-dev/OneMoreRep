# Bitácora de Diseño y Frontend Móvil: OneMoreRep

> Archivo de diseño en Figma: **[PEGAR AQUÍ EL ENLACE]** (acceso de lectura para el docente)
>
> Las partes marcadas con `TODO` las debe completar el autor antes de entregar (capturas, prompts reales).

## 1. Identidad de marca y UI Kit base

**Nombre:** OneMoreRep. Viene de la frase "una repetición más" que se dice en el gimnasio: refleja constancia y el momento exacto del problema (registrar la última serie sin perder el ritmo).

**Logo:** vectorial, una barra con discos sobre un cuadrado naranja de esquinas redondeadas. Se mantiene legible a 48 px. Versiones: horizontal, ícono de app (1024 × 1024) y splash (ver página 1 del Figma).

`TODO: pegar en docs/img/ las capturas del logo, ícono 1024 y splash`

**Paleta** (misma que `frontend/src/constants/theme.ts` y que los estilos de color del Figma):

| Grupo | Color | HEX | Justificación |
|---|---|---|---|
| Primario | Naranja 500 | `#FF5A36` | Acción principal y marca. Alta energía y destaca sobre negro. |
| Primario | Naranja 600 | `#E04A28` | Estado presionado. |
| Primario | Naranja 300 | `#FF8A76` | Enlaces y acentos suaves. |
| Secundario | Azul 500 | `#4DA3FF` | Información, foco y progreso. Contrasta con el naranja. |
| Secundario | Azul 700 | `#1E6FD1` | Estado presionado del secundario. |
| Neutro | Negro | `#000000` | Fondo. Poco deslumbramiento en gimnasios y ahorro de batería en OLED. |
| Neutro | Superficie | `#171717` | Tarjetas y barras. |
| Neutro | Input | `#222222` | Campos de texto y chips. |
| Neutro | Borde / Borde input | `#2B2B2B` / `#3A3A3A` | Separadores. |
| Neutro | Texto / secundario / placeholder | `#F4F4F4` / `#A0A0A0` / `#8F8F8F` | Jerarquía de texto, todos con contraste de 4,5:1 o más sobre el fondo. |
| Semántico | Error | `#FF6B6B` | Errores y acciones destructivas. |
| Semántico | Éxito | `#3DDC84` | Serie completada o guardado correcto. |
| Semántico | Advertencia | `#FFC93C` | Avisos. |

**Escala tipográfica:** Barlow Condensed SemiBold Italic (títulos: 38 y 28) e Inter (encabezado 20, cuerpo 16, botón 18, etiqueta 14). El cuerpo es de 16 o más.

## 2. Arquitectura y flujo de usuario

**Caso de uso:** Carla entrena fuerza. Entre series tiene 90 s de descanso, una mano libre y el celular en el bolsillo. Hoy anota en notas o en papel y pierde el hilo. Con OneMoreRep abre su rutina con un toque, ajusta series y carga con botones grandes en la zona del pulgar, guarda y vuelve a la barra.

Storyboard de 5 viñetas y mapa de navegación: página 2 del Figma.

`TODO: capturas del storyboard y del mapa de navegación`

**Navegación (Expo Router):** `src/app/_layout.tsx` (Stack raíz) → `index.tsx` (Login) y `register.tsx`; `(tabs)/_layout.tsx` (pestañas) → `rutinas`, `progreso`, `perfil`. En Rutinas, crear y editar ocurre dentro de la misma pantalla en dos pasos (nombre y ejercicios).

## 3. Evolución visual

`TODO: comparación lado a lado de los wireframes en escala de grises (Figma, página 2) y los mockups de alta fidelidad (Figma, página 3)`

## 4. Evidencia del frontend

Pantallas implementadas: Login, Registro, Rutinas (lista, crear y editar), Progreso y Perfil. La lista de rutinas usa `FlatList`.

`TODO: capturas tomadas en el teléfono (Expo Go, SDK 58) de cada pantalla`

## 5. Justificación técnica y ergonómica

- **Jerarquía visual:** un solo botón naranja por pantalla para la acción principal; el resto usa texto o contorno, lo que reduce la duda sobre qué tocar.
- **Tamaños táctiles:** las acciones principales y secundarias miden 48 pt o más (botones de 52 pt, "Editar"/"Eliminar" de 48 pt, chips PC/Kg de 48 pt).
- **Alcance del pulgar:** "Guardar rutina", "Agregar ejercicio" y la barra de pestañas quedan en el tercio inferior de la pantalla.
- **Carga cognitiva:** crear una rutina se divide en dos pasos cortos (nombre y ejercicios); los errores aparecen junto al campo y con color semántico.
- **Contraste:** texto y botones cumplen WCAG AA (4,5:1 en texto, 3:1 en íconos y texto grande). Se subió el placeholder de `#777777` a `#8F8F8F` por esa razón.
- **Colores centralizados:** `constants/theme.ts` reemplazó unos 88 colores repetidos. Cambiar un color se hace en un solo lugar.

## 6. Bitácora de IA generativa

**Herramientas usadas:** GitHub Copilot (login, navegación, backend y rutinas) y Claude Code (depuración, Figma, estilos, refactor y documentación).

> Las conversaciones originales con Copilot no se conservaron. Los diálogos siguientes son un resumen simplificado de lo que se pidió y lo que resolvió la IA; no son una copia del texto completo.

**login/register (Copilot):**
- José: "Crea un login y un registro con correo y contraseña conectados a Firebase Authentication."
- IA: "Listo, creé las dos pantallas con campos controlados y usé `signInWithEmailAndPassword` y `createUserWithEmailAndPassword`."
- José: "Que el registro también guarde el nombre del usuario."
- IA: "Después de crear la cuenta uso `updateProfile` para guardar el `displayName`."

**logo y fuente (Copilot):**
- José: "Quiero usar la fuente Barlow Condensed en los títulos y mostrar mi logo en el login."
- IA: "Carga la fuente con `expo-font` y muestra el logo con un componente `Logo`."

**pestañas (Copilot):**
- José: "Crea una navegación con pestañas: Rutinas, Progreso y Perfil, con Expo Router."
- IA: "Creé la carpeta `(tabs)` con su `_layout.tsx` y una pantalla por cada pestaña."

**backend y base de datos (Copilot):**
- José: "Separa el proyecto en frontend y backend. El backend debe guardar las rutinas en MongoDB y comprobar la sesión de Firebase."
- IA: "Hice una API con Express y Mongoose, con un middleware que valida el token de Firebase en cada solicitud."
- José: "Que la app llame a esa API con el token del usuario."
- IA: "Agregué `lib/api.ts` con `fetch` y el encabezado `Authorization`."

**rutinas (Copilot):**
- José: "Quiero crear, editar y eliminar rutinas, con ejercicios, series y tipo de carga."
- IA: "Hice la pantalla Rutinas con un formulario en dos pasos y las llamadas a la API."

**rutinas que no cargaban (Claude Code):**
- José: "No me muestra mis rutinas ya creadas en mi cuenta."
- IA: "Reviso la conexión entre la app, la API y la base de datos."
- José: "Sigue sin cargar, se demora y termina con error por tiempo de espera, pero el login funciona bien."
- IA: "Busco por qué la solicitud a la API no responde a tiempo."

**Figma (Claude Code):**
- José: "Me piden un Figma del proyecto."
- IA: "Revisé tus pantallas y colores. Necesitas identidad, storyboard, wireframes, mockups y mapa de navegación."
- José: "Conéctate tú a Figma y hazlo."
- IA: "Conecté Figma y armé la paleta, la tipografía, los componentes con estados, el storyboard, los wireframes y el mapa. El plan gratuito solo permite 3 páginas, así que el mapa quedó en la página 2."

**colores y estilos (Claude Code):**
- José: "Modifica la app para que coincida con el Figma."
- IA: "Creé `constants/theme.ts` con los colores del Figma y reemplacé unos 88 colores repetidos. Subí el contraste del texto de ayuda a `#8F8F8F` y cambié la lista de rutinas a `FlatList`."

**simplificar y documentar (Claude Code):**
- José: "Optimiza el código y documéntalo, porque mañana tengo que presentarlo y entenderlo."
- IA: "Separé el botón, el formulario de ejercicio y la tarjeta de rutina en componentes, comenté el código en español y escribí una guía en `docs/guia-codigo.md`."


---

# Avance N°2: integración con base de datos NoSQL y funcionalidad nativa

Ruta elegida: **MongoDB con API propia** (Express + Mongoose) conectada a MongoDB Atlas. La API se ejecuta en la red local (`npm run dev` en `backend/`) y la app la usa por `EXPO_PUBLIC_API_URL`. Funcionalidad nativa: **cámara y galería** con `expo-image-picker`, para ponerle foto a una rutina.

## 1. Arquitectura de la integración

```mermaid
flowchart LR
    A["Pantalla Rutinas<br/>(rutinas.tsx)"] --> B["Servicio<br/>(lib/api.ts, fetch)"]
    B -->|"HTTP + token de Firebase"| C["API Express<br/>(routes/routines.js)"]
    C --> D["Mongoose<br/>(models/routine.js)"]
    D --> E[("MongoDB Atlas<br/>routines, users, workouts")]
    E --> D --> C -->|JSON| B --> A
```

- La pantalla no hace `fetch`: llama a funciones de `frontend/src/lib/api.ts` (`getRoutines`, `createRoutine`, `updateRoutine`, `deleteRoutine`). Esas funciones agregan el token de Firebase y leen la URL desde `EXPO_PUBLIC_API_URL`.
- La API (`requireAuth`) verifica el token con Firebase Admin y usa el `uid` como `ownerId`, así cada usuario solo ve y modifica sus rutinas.
- **Por qué MongoDB con API propia:** una rutina es un documento con una lista de ejercicios que se lee siempre junta. La cadena de conexión queda solo en el backend, nunca dentro de la app. Firebase sigue solo para autenticación.
- **Estados de la pantalla:** carga (`ActivityIndicator` y pull-to-refresh), error con el mensaje del servidor y reintento (deslizar para recargar), estado vacío ("Aún no tienes rutinas") y botones deshabilitados mientras se guarda o elimina. Sin conexión, el `fetch` falla y se muestra el error en pantalla; la app no se cierra.

## 2. Modelo de datos

Tres colecciones del dominio: `users`, `routines` y `workouts`. El detalle completo (diagrama, tipos, índices y consultas) está en [bd-nosql.md](bd-nosql.md). Ejemplo de `routines`, con el campo de foto de este avance:

```json
{
  "_id": "b10000000000000000000001",
  "ownerId": "seed-camila.rojas",
  "name": "Tren inferior",
  "photo": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "exercises": [
    { "name": "Sentadillas", "imageKey": "squats", "loadType": "weighted", "weightKg": 40, "sets": 4 }
  ],
  "createdAt": "2026-11-13T12:00:00Z",
  "updatedAt": "2026-11-13T13:00:00Z"
}
```

- **Se embebe** `exercises` dentro de `routines`: la pantalla siempre los pide junto con la rutina y nunca solos, así se lee con una sola consulta.
- **Se referencia** `routineId` en `workouts`, porque un entrenamiento es un registro propio que se repite muchas veces; además guarda una copia del nombre (`routineName`) para el historial.
- `ownerId` es el `uid` de Firebase (string). Las fechas son de tipo `Date`, no texto. `_id` es un `ObjectId`.
- **Foto:** va como texto base64 dentro de la rutina (`data:image/jpeg;base64,...`), con tope de ~700 KB. Es simple para este avance; con muchas fotos convendría un almacenamiento de archivos (Firebase Storage) y guardar solo la URL.
- **Índice:** `routines { ownerId: 1, updatedAt: -1 }` sirve a la lista de Rutinas (la API filtra por dueño y ordena por última modificación).

## 3. Evidencia de la base

![Colecciones con datos en Atlas](img/datos-atlas.png)

![Consultas por pantalla](img/consultas-crud.png)

![Índices con explain antes y después](img/indices-explain.png)

![Datos de prueba sin duplicar](img/seed-conteos.png)

## 4. Seguridad y validación

- **Formulario:** el nombre es obligatorio (máximo 80), los ejercicios tienen límites y los botones se bloquean mientras se guarda.
- **Servidor (Express + Mongoose):** `routes/routines.js` valida nombre, ejercicios y foto (solo `data:image/jpeg;base64,` de hasta 700 KB o `null`); el esquema Mongoose (`models/routine.js`) exige campos requeridos y tipos.
- **Base (`$jsonSchema`):** `database/schema/validators.js` rechaza documentos inválidos aunque no pasen por la API, incluida una foto que no sea texto.

![Inserciones inválidas rechazadas por la base](img/validacion-rechazo.png)

- **Credenciales:** `backend/.env`, `backend/firebase-service-account.json` y `frontend/.env` están en `.gitignore`; en el repositorio solo hay `.env.example` con los nombres. La cadena de MongoDB existe únicamente en el backend.
- **Qué expone `EXPO_PUBLIC_`:** todo lo que lleva ese prefijo se incluye en el código que se descarga en el teléfono, por eso ahí solo va la URL de la API y la configuración web de Firebase (que es pública por diseño; la seguridad la dan las reglas y la verificación del token en el servidor). Nunca va ahí un secreto como `MONGODB_URI`.

Variables de entorno (sin valores):

| Archivo | Variable |
|---|---|
| `backend/.env` | `PORT`, `MONGODB_URI`, `GOOGLE_APPLICATION_CREDENTIALS` |
| `frontend/.env` | `EXPO_PUBLIC_API_URL` |
| `frontend/.env` | `EXPO_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` |

## 5. Funcionalidad nativa

**Cámara y galería (`expo-image-picker`)**, dentro del formulario de crear o editar rutina (paso del nombre): botones "Tomar foto" y "Elegir de la galería". La foto se ve en el formulario, se guarda en el campo `photo` de la rutina en Mongo y se muestra en la tarjeta de la lista.

- **Permisos:** se piden justo al tocar el botón (`requestCameraPermissionsAsync` o `requestMediaLibraryPermissionsAsync`). Los textos que explica el sistema están en `app.json` (plugin `expo-image-picker`).
- **Si se rechazan:** la app muestra un aviso ("Sin permiso de cámara no se puede tomar la foto...") y sigue funcionando; se puede crear la rutina sin foto.
- **Peso:** calidad 0,2 y recorte 16:9 para que entre bajo el límite; si aun así es muy pesada se avisa.
- Código: función `pickPhoto` en `frontend/src/app/(tabs)/rutinas.tsx` y `routine-card.tsx`.

<!-- TODO: agregar capturas del teléfono en docs/img/: permiso-camara.png, foto-formulario.png, foto-tarjeta.png y foto-atlas.png -->

## 6. Bitácora de IA generativa (Avance N°2)

**Herramienta:** Claude Code (Claude Sonnet 5.5). Las conversaciones del Avance N°1 con Copilot están en la sección 6 de arriba; la IA de la base de datos, en [bd-nosql.md](bd-nosql.md#7-uso-de-ia-generativa).

| # | Prompt | Captura |
|---|---|---|
| 1 | Pegué la rúbrica del Avance N°2 y le pedí que la comparara con el repositorio | [captura](img/ia-07-rubrica.png) |
| 2 | "Agrégale foto a las rutinas con expo-image-picker. Que se pueda sacar con la cámara o elegir de la galería, que pida permiso y no se caiga si lo rechazo. Guárdala en Mongo en routines y muéstrala en la tarjeta. Actualiza también el modelo, el validador y la ruta." | [captura](img/ia-08-nativa.png) |
| 3 | "Pasa la config de Firebase a variables EXPO_PUBLIC_ y actualiza el .env.example. Después agrega la sección Avance N°2 en docs/bitacora.md con lo que pide la rúbrica, actualiza el README y reescribe el guion de defensa. En lo de IA pon solo lo que pasó de verdad." | [captura](img/ia-09-docs.png) |
| 4 | "Haz los commits de todo esto, por partes y sin coautor." | |

**Qué se revisó y corrigió:**

- **Hueco de la rúbrica:** el análisis inicial mostró que la app no tenía ninguna funcionalidad nativa y que la bitácora no tenía sección del Avance N°2. Se agregaron ambas.
- **API de Expo:** antes de escribir código se consultaron los docs de `expo-image-picker` del SDK 58. Resultado: `mediaTypes` se escribe como lista (`['images']`) porque `MediaTypeOptions` está obsoleto.
- **Límite de la API:** `express.json({ limit: '10kb' })` habría rechazado toda foto; se subió a 1 MB.
- **Validador de la base:** el `$jsonSchema` de `routines` tiene `additionalProperties: false`, así que habría rechazado el campo nuevo; se agregó `photo` y una prueba de rechazo en `database/schema/test-invalid.js`.
- **Configuración de Firebase:** estaba escrita directo en `firebaseConfig.js`; se movió a variables `EXPO_PUBLIC_FIREBASE_*` y los valores quedaron solo en `frontend/.env`. La clave que estaba en el código sigue en el historial de Git, pero es la clave web pública de Firebase, no un secreto.
- **Herramientas del equipo:** la IA intentó usar Python para editar archivos y no estaba instalado; lo rehízo con Node. Un primer intento de edición también falló por los saltos de línea de Windows (CRLF) y se corrigió.
- **Sin probar en el teléfono:** la IA ejecutó `tsc`, `lint` y las pruebas de rechazo de la base, pero no puede abrir Expo Go; el flujo de la foto en el teléfono lo prueba el estudiante.
