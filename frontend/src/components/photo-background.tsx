import { Image, type ImageContentPosition, type ImageSource } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { radius } from '../constants/theme';

/**
 * Foto de fondo con una capa oscura encima para que el texto se lea.
 * Ocupa todo el contenedor padre: el padre debe tener `overflow: 'hidden'` (y su propio alto).
 */
export default function PhotoBackground({
  source,
  position = 'center',
  dim = 0.6
}: {
  source: ImageSource | number;
  position?: ImageContentPosition;
  /** Qué tan oscura es la capa, de 0 (nada) a 1 (negro). */
  dim?: number;
}) {
  return (
    <>
      <Image
        accessible={false}
        contentFit="cover"
        contentPosition={position}
        source={source}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0, 0, 0, ${dim})` }]} />
    </>
  );
}

/** Tarjeta grande con foto de fondo y contenido encima (encabezado de Rutinas y Progreso). */
export function PhotoHero({
  source,
  position,
  children
}: {
  source: ImageSource | number;
  position?: ImageContentPosition;
  children: ReactNode;
}) {
  return (
    <View style={styles.hero}>
      <PhotoBackground dim={0.55} position={position} source={source} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.card, justifyContent: 'flex-end', minHeight: 150, overflow: 'hidden', padding: 20 }
});
