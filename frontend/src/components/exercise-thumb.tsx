import { Image, StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { colors, radius } from '../constants/theme';

/** Miniatura de un ejercicio: su foto si tiene, o un ícono para que la lista nunca quede vacía de imagen. */
export default function ExerciseThumb({ photo, name }: { photo?: string | null; name: string }) {
  if (photo) {
    return <Image accessibilityLabel={`Foto de ${name}`} source={{ uri: photo }} style={styles.thumb} />;
  }
  return (
    <View accessible={false} style={[styles.thumb, styles.fallback]}>
      <Svg height={26} viewBox="0 0 40 24" width={40}>
        <Rect fill={colors.textSecondary} height={4} rx={2} width={24} x={8} y={10} />
        <Rect fill={colors.placeholder} height={20} rx={3} width={6} x={2} y={2} />
        <Rect fill={colors.placeholder} height={20} rx={3} width={6} x={32} y={2} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { borderRadius: radius.button, height: 48, marginRight: 12, width: 64 },
  fallback: { alignItems: 'center', backgroundColor: colors.input, justifyContent: 'center' }
});
