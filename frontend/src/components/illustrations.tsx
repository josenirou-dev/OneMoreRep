import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors } from '../constants/theme';

/** Ilustraciones de los estados vacíos, dibujadas en SVG con los colores de la app (sin imágenes externas). */

/** Mancuerna: "Aún no tienes rutinas". */
export function DumbbellIllustration() {
  return (
    <Svg accessible={false} height={110} style={{ alignSelf: 'center' }} viewBox="0 0 200 120" width={180}>
      <Ellipse cx={100} cy={104} fill={colors.border} rx={70} ry={6} />
      <Rect fill={colors.textSecondary} height={8} rx={4} width={100} x={50} y={56} />
      <Rect fill={colors.secondary} height={24} rx={3} width={6} x={48} y={48} />
      <Rect fill={colors.secondary} height={24} rx={3} width={6} x={146} y={48} />
      <Rect fill={colors.primary} height={64} rx={5} width={16} x={32} y={28} />
      <Rect fill={colors.primary} height={64} rx={5} width={16} x={152} y={28} />
      <Rect fill={colors.primaryLight} height={40} rx={4} width={12} x={18} y={40} />
      <Rect fill={colors.primaryLight} height={40} rx={4} width={12} x={170} y={40} />
      <Circle cx={30} cy={16} fill={colors.secondary} r={3} />
      <Circle cx={176} cy={20} fill={colors.success} r={2.5} />
      <Circle cx={100} cy={22} fill={colors.warning} r={2} />
    </Svg>
  );
}

/** Barras que suben con una estrella: "Cada repetición cuenta". */
export function ProgressIllustration() {
  return (
    <Svg accessible={false} height={110} style={{ alignSelf: 'center' }} viewBox="0 0 200 120" width={180}>
      <Ellipse cx={100} cy={106} fill={colors.border} rx={80} ry={5} />
      <Rect fill={colors.secondary} height={34} rx={6} width={30} x={40} y={70} />
      <Rect fill={colors.primaryLight} height={54} rx={6} width={30} x={85} y={50} />
      <Rect fill={colors.primary} height={78} rx={6} width={30} x={130} y={26} />
      <Path
        d="M145 4 L147.35 10.76 L154.51 10.91 L148.8 15.24 L150.88 22.09 L145 18 L139.12 22.09 L141.2 15.24 L135.49 10.91 L142.65 10.76 Z"
        fill={colors.warning}
      />
      <Circle cx={30} cy={40} fill={colors.success} r={3} />
      <Circle cx={176} cy={50} fill={colors.secondary} r={2.5} />
    </Svg>
  );
}
