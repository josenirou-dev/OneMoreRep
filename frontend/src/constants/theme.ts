/**
 * Constantes de diseño de OneMoreRep.
 *
 * Son los MISMOS valores que los estilos de color y de texto del archivo de Figma
 * (página "Identidad y UI Kit"). Ninguna pantalla debe escribir un color a mano:
 * si hay que cambiar un color de la app, se cambia aquí y se actualiza en todas partes.
 */
export const colors = {
  // Primario (naranja): acción principal y marca
  primary: '#FF5A36',
  primaryPressed: '#E04A28', // estado "presionado" de los botones
  primaryLight: '#FF8A76', // enlaces
  // Secundario (azul): información y foco
  secondary: '#4DA3FF',
  secondaryPressed: '#1E6FD1',
  // Neutros (la app usa tema oscuro)
  background: '#000000', // fondo de pantallas
  surface: '#171717', // tarjetas
  input: '#222222', // campos de texto y chips
  border: '#2B2B2B', // bordes de tarjetas y separadores
  inputBorder: '#3A3A3A', // bordes de campos
  textSecondary: '#A0A0A0',
  placeholder: '#8F8F8F', // contraste 4,5:1 o más sobre el fondo (WCAG AA)
  text: '#F4F4F4',
  onPrimary: '#171717', // texto que va SOBRE un fondo naranja
  tabBar: '#111111',
  tabBarBorder: '#292929',
  // Semánticos
  error: '#FF6B6B',
  success: '#3DDC84',
  warning: '#FFC93C'
} as const;

/** Tipografía de títulos (Barlow Condensed). Se carga en src/app/_layout.tsx. */
export const fonts = {
  display: 'BarlowCondensed_600SemiBold_Italic'
} as const;

/** Radios de esquina del sistema de diseño. */
export const radius = {
  button: 13, // botones y campos de texto
  card: 16,
  chip: 12
} as const;

/** Alto mínimo táctil: 48 dp (44 pt en iOS). La rúbrica lo exige para las acciones principales. */
export const minTouch = 48;
