# OneMoreRep

App móvil para **registrar tus entrenamientos sin perder el ritmo**. Resuelve un problema concreto del gimnasio: anotar las series y repeticiones entre un descanso y otro, con una mano libre y pocos segundos, sin depender de notas o papel.

> Proyecto del curso *Tecnologías Web y Móviles* (Ingeniería Civil en Informática), Avance N°2: integración con base de datos NoSQL (MongoDB) y funcionalidad nativa (cámara y galería).

- **Base de datos NoSQL (informe):** [docs/bd-nosql.md](./docs/bd-nosql.md), con los scripts en [database/](./database/)
- **Bitácora de diseño y uso de IA** (incluye la sección del Avance N°2): [docs/bitacora.md](./docs/bitacora.md)
- **Guía del código:** [docs/guia-codigo.md](./docs/guia-codigo.md)

<!-- TODO Avance N°1: agregar el enlace de Figma y las capturas del teléfono
(docs/img/login.png, rutinas.png, crear-rutina.png y perfil.png). -->

## Qué puedes hacer en la app

- Crear una cuenta, iniciar sesión y recuperar la contraseña (Firebase Authentication).
- **Rutinas:** crear, ver, editar y eliminar rutinas, guardadas en MongoDB Atlas. Cada ejercicio tiene nombre, series y tipo de carga (peso corporal, kilos o ambos).
- **Foto de cada ejercicio (cámara o galería, opcional):** al agregar o editar un ejercicio se puede tomar una foto o elegir una de la galería. La foto se achica, se guarda en la base y se ve junto al ejercicio y en la tarjeta de la rutina. Si se rechaza el permiso, la app avisa y sigue funcionando.
- Navegar con una barra de pestañas: Rutinas, Progreso y Perfil.
- **Progreso:** pantalla preparada; el registro de series por entrenamiento llega en el siguiente avance.

## Stack

| Parte | Tecnología |
|---|---|
| App móvil | React Native 0.88 + **Expo SDK 58**, TypeScript, **Expo Router** (navegación por archivos) |
| Autenticación | Firebase Authentication |
| Funcionalidad nativa | `expo-image-picker` (cámara y galería) |
| API | Node.js + Express 5 |
| Base de datos | MongoDB Atlas (Mongoose) |
| Diseño | Figma |

La app **nunca se conecta directamente a MongoDB**: envía solicitudes a la API con el token de Firebase, y la API verifica el token antes de leer o guardar las rutinas del usuario.

## Requisitos

- **Node.js 22** (se desarrolló con la 22; Expo SDK 58 requiere una versión LTS reciente).
- **Expo Go** en el teléfono, compatible con **SDK 58** (se instala desde la tienda de apps).
- Teléfono y computador en la **misma red Wi-Fi**.
- Una cuenta gratuita de [MongoDB Atlas](https://www.mongodb.com/atlas) y un proyecto de [Firebase](https://console.firebase.google.com/) con *Authentication* (correo y contraseña) activado.

## Instalación y ejecución

### 1. Clonar e instalar

```bash
git clone https://github.com/josenirou-dev/OneMoreRep.git
cd OneMoreRep

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configurar el backend

1. En MongoDB Atlas crea un cluster, un usuario de base de datos y, en *Network Access*, autoriza tu IP actual (o `0.0.0.0/0` mientras desarrollas). Copia la URI de conexión.
2. En Firebase: *Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada*. Guarda el archivo como `backend/firebase-service-account.json` (**no lo subas a Git**).
3. Copia `backend/.env.example` a `backend/.env` y completa `MONGODB_URI`.

### 3. Configurar el frontend

1. Copia `frontend/.env.example` a `frontend/.env`.
2. Cambia la IP de `EXPO_PUBLIC_API_URL` por la **IP local de tu computador** (por ejemplo, `http://192.168.1.13:3000`). En Windows: `ipconfig`; en macOS/Linux: `ifconfig`.
3. Completa las variables `EXPO_PUBLIC_FIREBASE_*` con la configuración web de tu proyecto de Firebase (*Configuración del proyecto → Tus apps*).

### 4. Ejecutar

En dos terminales:

```bash
# Terminal 1: API (http://localhost:3000)
cd backend
npm run dev

# Terminal 2: app móvil
cd frontend
npx expo start
```

Comprueba la API en `http://localhost:3000/health`: debe responder `{"status":"ok","database":"connected"}`.

Abre **Expo Go** en el teléfono y escanea el código QR que muestra la terminal.

> Si cambias de red Wi-Fi, vuelve a poner la IP del computador en `frontend/.env` y reinicia con `npx expo start --clear`.

## Variables de entorno

Los archivos `.env` no se suben a Git; cada `.env.example` lista los nombres.

| Archivo | Variable | Para qué |
|---|---|---|
| `backend/.env` | `PORT` | Puerto de la API (3000) |
| `backend/.env` | `MONGODB_URI` | Cadena de conexión a Atlas (solo en el backend) |
| `backend/.env` | `GOOGLE_APPLICATION_CREDENTIALS` | Ruta a la clave de servicio de Firebase |
| `frontend/.env` | `EXPO_PUBLIC_API_URL` | URL de la API (IP local del computador) |
| `frontend/.env` | `EXPO_PUBLIC_FIREBASE_*` | Configuración web de Firebase (6 variables) |

Todo lo que empieza con `EXPO_PUBLIC_` queda dentro de la app, por eso ahí no va ningún secreto.

## Arquitectura

```
Pantalla (rutinas.tsx) → servicio (lib/api.ts, fetch) → API Express → Mongoose → MongoDB Atlas
```

La API verifica el token de Firebase y usa el `uid` como dueño de cada rutina. Detalle en la sección "Avance N°2" de [docs/bitacora.md](./docs/bitacora.md).

## Estructura del proyecto

```
OneMoreRep/
├── frontend/          App móvil (Expo)
│   └── src/
│       ├── app/           Pantallas (Expo Router): login, registro y pestañas
│       ├── components/    Componentes reutilizables (botón, formularios, tarjetas, logo)
│       ├── constants/     Colores, fuentes y medidas (iguales al Figma)
│       └── lib/           Llamadas a la API y lógica de validación
├── backend/           API (Express + MongoDB)
├── database/          Validación, datos de prueba, consultas e índices (MongoDB)
└── docs/              Informe de la base de datos, bitácora y guía del código
```

Más detalle en [docs/guia-codigo.md](./docs/guia-codigo.md).

## Scripts útiles (en `frontend/`)

```bash
npx expo start          # iniciar la app
npx tsc --noEmit        # revisar tipos
npx expo lint           # revisar el estilo del código
```

## Diseño

El archivo de Figma contiene el sistema de diseño (logo, paleta, tipografía y componentes con sus estados), el storyboard, los wireframes en escala de grises, el mapa de navegación y los mockups de alta fidelidad. Los colores y tipografías del Figma están centralizados en `frontend/src/constants/theme.ts`.

## Licencia

Ver [LICENSE](./LICENSE).

## Créditos de imágenes

Fotos de [Unsplash](https://unsplash.com) (Unsplash License, uso libre), en `frontend/assets/images/`:

- `foto-rutinas.jpg`: [Person lifting barbell in gym](https://unsplash.com/photos/person-lifting-barbell-in-gym-qZ-U9z4TQ6A)
- `foto-progreso.jpg`: [A black and white photo of a dumbbell](https://unsplash.com/photos/a-black-and-white-photo-of-a-dumbbell-JWK2H-2qz1Y)
- `foto-entrenamiento.jpg`: [A man lifting a barbell in a gym](https://unsplash.com/photos/a-man-lifting-a-barbell-in-a-gym-YNxf9Ph3D9c)
- `foto-login.jpg`: [Man lifting barbell in dark gym](https://unsplash.com/photos/man-lifting-barbell-in-dark-gym-4dlhin0ghOk)
