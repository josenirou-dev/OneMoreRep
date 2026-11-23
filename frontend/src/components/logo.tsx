import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { colors, fonts } from '../constants/theme';

/**
 * Partes de la barra con discos, en una cuadrícula de 100 × 100: [x, y, ancho, alto].
 * Es el mismo dibujo del ícono de app del Figma.
 */
const BARBELL_PARTS = [
  [18, 47, 64, 6], // barra
  [18, 32, 6, 36], // disco exterior izquierdo
  [27, 38, 6, 24], // disco interior izquierdo
  [67, 38, 6, 24], // disco interior derecho
  [76, 32, 6, 36] // disco exterior derecho
] as const;

type LogoProps = {
  /** Alto total del logo. El ícono y el texto se escalan a partir de este valor. */
  height?: number;
};

/**
 * Logo de OneMoreRep: ícono (cuadrado naranja con barra) + nombre.
 * Es vectorial (SVG), así que se ve nítido en cualquier tamaño, y coincide con el logo del Figma.
 */
export default function Logo({ height = 80 }: LogoProps) {
  const iconSize = height * 0.7;

  return (
    <View
      accessibilityLabel="OneMoreRep"
      accessibilityRole="image"
      style={[styles.row, { gap: height * 0.15 }]}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 100 100">
        <Rect width={100} height={100} rx={22} fill={colors.primary} />
        {BARBELL_PARTS.map(([x, y, width, h]) => (
          <Rect key={`${x}-${y}`} x={x} y={y} width={width} height={h} rx={1.5} fill={colors.onPrimary} />
        ))}
      </Svg>
      <Text style={[styles.name, { fontSize: height * 0.55 }]}>
        OneMore<Text style={styles.nameAccent}>Rep</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row'
  },
  name: {
    color: colors.text,
    fontFamily: fonts.display
  },
  nameAccent: {
    color: colors.primary
  }
});
