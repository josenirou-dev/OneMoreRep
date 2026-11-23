# Guía del código del frontend (para la defensa)

Esta guía explica cómo está organizada la app y responde las preguntas que probablemente haga el docente.
Todo el frontend está en `frontend/src/`.

## 1. Estructura

```
src/
├── app/                  ← PANTALLAS (cada archivo es una ruta de Expo Router)
│   ├── _layout.tsx       ← layout raíz: fuentes, sesión de Firebase y protección de rutas
│   ├── index.tsx         ← Login            (ruta "/")
│   ├── register.tsx      ← Registro         (ruta "/register")
│   └── (tabs)/           ← grupo de pestañas
│       ├── _layout.tsx   ← barra de pestañas (Tabs)
│       ├── rutinas.tsx   ← lista, crear, editar y eliminar rutinas
│       ├── progreso.tsx  ← estado vacío (se completa en el siguiente avance)
│       └── perfil.tsx    ← datos de la cuenta y cerrar sesión
├── components/           ← piezas reutilizables (equivalen a los componentes del Figma)
│   ├── button.tsx        ← botón con variantes y estados
│   ├── auth-input.tsx    ← campo de texto de acceso
│   ├── auth-screen.tsx   ← estructura común de Login y Registro
│   ├── exercise-form.tsx ← formulario de un ejercicio (agregar y editar)
│   ├── routine-card.tsx  ← tarjeta de una rutina
│   ├── logo.tsx          ← logo vectorial
│   └── tab-icon.tsx      ← íconos de la barra de pestañas
├── constants/theme.ts    ← colores, fuentes, radios (iguales al Figma)
└── lib/
    ├── api.ts            ← llamadas al backend (fetch)
    └── routine-utils.ts  ← validación de ejercicios (lógica pura, sin React)
```

Regla simple: **`app/` solo tiene pantallas; todo lo demás está fuera**, como pide Expo Router.

## 2. Navegación con Expo Router

- Cada archivo de `src/app/` es una pantalla. `index.tsx` es la ruta `/`.
- `_layout.tsx` **no es una pantalla**: define cómo se organizan las pantallas de su carpeta.
  - `app/_layout.tsx` usa un `Stack` (pila de pantallas).
  - `app/(tabs)/_layout.tsx` usa `Tabs` (barra de pestañas). Los paréntesis `(tabs)` agrupan rutas sin agregar nada a la URL.
- Para pasar de una pantalla a otra se usa `<Link href="/register">` (en `auth-screen.tsx`) o `router.replace(...)` (en el layout raíz).
- **Protección de rutas:** `app/_layout.tsx` escucha a Firebase (`onAuthStateChanged`). Sin sesión y dentro de las pestañas → va a Login. Con sesión y en Login/Registro → va a las pestañas. Por eso las pantallas **no navegan** al iniciar o cerrar sesión.
- Esta versión no usa rutas dinámicas ni parámetros: editar una rutina ocurre dentro de la misma pantalla Rutinas.

## 3. Estado y datos (cómo viaja un dato)

Ejemplo: **crear una rutina**.

1. El usuario escribe el nombre → `onChangeText={setName}` guarda el texto en el estado `name` (input **controlado**: el campo siempre muestra lo que dice el estado).
2. En el paso 2, `ExerciseForm` valida con `validateExercise` (en `lib/routine-utils.ts`) y entrega un ejercicio válido a la pantalla por la prop `onSubmit`.
3. La pantalla lo agrega al estado `exercises` con `setExercises`. **Cambiar un estado con `useState` hace que React vuelva a dibujar la pantalla**: así aparece el ejercicio en la lista.
4. Al pulsar "Guardar rutina", `handleSaveRoutine` pide el token a Firebase y llama a `createRoutine` (`lib/api.ts`), que hace un `fetch` POST al backend. El backend guarda en MongoDB y responde con la rutina creada.
5. La rutina nueva se agrega a `routines` y la lista se actualiza sola.

**Props vs estado:**
- **Estado** (`useState`): datos que pertenecen a un componente y cambian con el tiempo (lo que se escribe, la lista de rutinas).
- **Props**: datos que un componente **recibe** de su padre (`RoutineCard` recibe `routine`, `onEdit`, `onDelete`). Los hijos no modifican las props: avisan al padre con una función.

## 4. Componentes de React Native usados y por qué

| Componente | Dónde | Por qué |
|---|---|---|
| `FlatList` | Lista de rutinas | Solo dibuja los elementos visibles: es eficiente con listas largas. `ScrollView` + `.map` dibuja todo siempre. |
| `Pressable` | Botones, chips, enlaces | Entrega el estado `pressed` para cambiar el color al tocar. |
| `TextInput` controlado | Todos los campos | El valor vive en un estado y se actualiza con `onChangeText`. |
| `ScrollView` | Login y Registro | Con el teclado abierto el contenido puede no caber; es poco contenido, no una lista. |
| `StyleSheet` + Flexbox | Todos los estilos | Los estilos se crean una vez y `flexDirection`, `alignItems`, `justifyContent` ordenan las pantallas. |
| `Svg` | Logo e íconos | Vectores nítidos a cualquier tamaño, sin imágenes. |

**Flexbox en pocas palabras:** el contenedor decide la dirección (`flexDirection: 'row'` o `'column'`, por defecto columna); `justifyContent` alinea en esa dirección y `alignItems` en la contraria.

## 5. Decisiones de diseño (relación con el Figma)

- **Constantes:** `constants/theme.ts` tiene los mismos colores que los estilos de color del Figma. Para cambiar un color de toda la app se edita ahí, en un solo lugar. *Cambio en vivo típico: cambiar `colors.primary` y ver todos los botones cambiar.*
- **Componentes:** `Button` = "Botón primario/secundario" del Figma (estados normal, presionado, deshabilitado y cargando); `ExerciseForm` + chips = "Campo de texto" y "Chip de carga"; `RoutineCard` = "Tarjeta de rutina"; la barra de pestañas usa los mismos íconos.
- **Táctil:** las acciones miden 48 dp o más (`minTouch` en el tema), por ergonomía con una mano.
- **Contraste:** textos y botones cumplen WCAG AA (4,5:1); el placeholder es `#8F8F8F`.
- **Jerarquía:** un solo botón naranja relleno por pantalla (la acción principal); lo demás es contorno o texto.

## 6. Cambios en vivo probables

| Pedido | Dónde se hace |
|---|---|
| Cambiar un color | `constants/theme.ts` |
| Agregar una pestaña | Crear `app/(tabs)/nueva.tsx` y un `<Tabs.Screen name="nueva" />` en `app/(tabs)/_layout.tsx` |
| Cambiar un texto o título | La pantalla correspondiente en `app/` |
| Mostrar un dato nuevo en la tarjeta | `components/routine-card.tsx` |
| Cambiar el límite de ejercicios o series | `lib/routine-utils.ts` (`MAX_EXERCISES`, `MAX_SETS`) |
| Cambiar la IP del backend | `frontend/.env` → `EXPO_PUBLIC_API_URL` |
