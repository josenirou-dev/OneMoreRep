import type { ColorValue } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';

type TabIconProps = {
  /** Color del ícono: lo entrega Expo Router (naranja si la pestaña está activa, gris si no). */
  color: ColorValue;
  name: 'rutinas' | 'progreso' | 'perfil';
  size?: number;
};

/**
 * Íconos de la barra de pestañas, iguales a los del Figma (cuadrícula de 24 × 24).
 * Se dibujan con SVG para no agregar una librería de íconos solo por tres figuras.
 */
export default function TabIcon({ color, name, size = 24 }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      {name === 'rutinas' ? (
        // Lista: tres líneas
        <>
          <Rect x={2} y={4} width={20} height={3} rx={1.5} />
          <Rect x={2} y={10.5} width={20} height={3} rx={1.5} />
          <Rect x={2} y={17} width={13} height={3} rx={1.5} />
        </>
      ) : name === 'progreso' ? (
        // Gráfico de barras
        <>
          <Rect x={3} y={12} width={5} height={9} rx={1.5} />
          <Rect x={10} y={6} width={5} height={15} rx={1.5} />
          <Rect x={17} y={2} width={5} height={19} rx={1.5} />
        </>
      ) : (
        // Persona: cabeza y cuerpo
        <>
          <Circle cx={12} cy={6} r={5} />
          <Rect x={3} y={13} width={18} height={9} rx={4.5} />
        </>
      )}
    </Svg>
  );
}
