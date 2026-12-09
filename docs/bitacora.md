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

# Avance N°2: base de datos y función nativa

La app ahora guarda y lee datos reales de **MongoDB Atlas** a través de mi propia API, y usa la **cámara y la galería** del teléfono para ponerle una foto a cada ejercicio.

## 1. Cómo funciona

```
Pantalla Rutinas  →  api.ts  →  API (Express)  →  MongoDB Atlas
```

- La app no habla directo con la base: le pide los datos a mi API, y la API los guarda en MongoDB Atlas.
- Elegí MongoDB porque una rutina es un documento con sus ejercicios dentro.
- Mientras carga se ve un indicador; si algo falla, aparece el error y se puede reintentar; si no hay rutinas, se muestra un mensaje.

## 2. Datos

Hay tres colecciones: `users`, `routines` y `workouts` (detalle en [bd-nosql.md](bd-nosql.md)). Así se ve una rutina:

```json
{
  "name": "Tren inferior",
  "ownerId": "uid del usuario",
  "exercises": [
    { "name": "Sentadillas", "sets": 4, "weightKg": 40, "photo": "data:image/jpeg;base64,..." }
  ]
}
```

- Los **ejercicios van dentro de la rutina**, porque siempre se leen juntos.
- Los **entrenamientos (`workouts`) apuntan a la rutina** con su `routineId`, porque se repiten muchas veces.

## 3. Evidencia de la base

![Colecciones en Atlas](img/datos-atlas.png)

![Índices](img/indices-explain.png)

## 4. Seguridad y validación

- Los datos se validan en tres lugares: el formulario, la API y la propia base de datos.
- Las claves están en archivos `.env`, que no se suben al repositorio. Solo se sube `.env.example`, con los nombres.
- La clave de MongoDB está solo en el backend, nunca en la app.
- Lo que empieza con `EXPO_PUBLIC_` queda dentro de la app, por eso ahí no va ningún secreto.

![La base rechaza datos inválidos](img/validacion-rechazo.png)

## 5. Función nativa

**Cámara y galería.** Al agregar o editar un ejercicio se puede tomar una foto o elegir una de la galería (es opcional). La foto se guarda en la base y se ve en el ejercicio y en la tarjeta de la rutina.

- Los permisos se piden al tocar el botón.
- Si el usuario los rechaza, la app avisa y sigue funcionando.

<!-- TODO: agregar capturas del teléfono en docs/img/: permiso-camara.png, foto-formulario.png y foto-tarjeta.png -->

## 6. Uso de IA

**Herramienta:** Claude Code. Los prompts principales:

| # | Prompt | Captura |
|---|---|---|
| 1 | "Agrégale foto a las rutinas con expo-image-picker. Que se pueda sacar con la cámara o elegir de la galería, que pida permiso y no se caiga si lo rechazo. Guárdala en Mongo en routines y muéstrala en la tarjeta. Actualiza también el modelo, el validador y la ruta." | [captura](img/ia-08-nativa.png) |
| 2 | "funciona correctamente las fotos pero, estas agregando fotos a la rutina, no a los ejercicios, entonces recuerda que mi app es como un tipo "lyfta", quiero que cada ejercicio tenga una imagen (opcional)" | [captura](img/ia-10-foto-ejercicio.png) |

**Qué se corrigió:**

- La IA puso la foto en la rutina y no en cada ejercicio. Lo pedí de nuevo y la movió.
- Revisó los docs de Expo antes de programar, porque la forma de usar `expo-image-picker` cambió.
- La API rechazaba las fotos por ser muy pesadas; se subió el límite y las fotos se achican antes de guardarse.
- La base también rechazaba el campo nuevo `photo`; se agregó a la validación.
- La configuración de Firebase estaba escrita dentro del código; se pasó a variables de entorno.
- Un import de `expo-image-manipulator` estaba mal escrito y el chequeo de tipos lo detectó.
- La IA no puede abrir Expo Go, así que la prueba en el teléfono la hice yo.
