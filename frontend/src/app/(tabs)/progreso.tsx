import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../../constants/theme';

/**
 * Pantalla "Progreso". Por ahora solo muestra el estado vacío del Figma:
 * el registro de series y repeticiones por entrenamiento se implementa en el siguiente avance.
 */
export default function ProgressScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Text style={styles.title}>Tu progreso</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Cada repetición cuenta</Text>
        <Text style={styles.description}>
          Tu progreso aparecerá aquí cuando registres tus entrenamientos.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 72
  },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 38 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 28,
    padding: 20
  },
  cardTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 8 }
});
