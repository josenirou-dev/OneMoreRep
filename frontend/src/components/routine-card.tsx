import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, minTouch, radius } from '../constants/theme';
import type { Routine } from '../lib/api';

type RoutineCardProps = {
  routine: Routine;
  /** Bloquea los botones mientras se guarda, se borra o se está creando otra rutina. */
  disabled: boolean;
  isDeleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

/**
 * Tarjeta de una rutina en la lista. Equivale al componente "Tarjeta de rutina" del Figma
 * (estado "con datos"; el estado vacío está en la pantalla Rutinas).
 */
export default function RoutineCard({
  routine,
  disabled,
  isDeleting,
  onEdit,
  onDelete
}: RoutineCardProps) {
  const count = routine.exercises?.length ?? 0;

  return (
    <View style={styles.card}>
      {routine.photo ? (
        <Image
          accessibilityLabel={`Foto de la rutina ${routine.name}`}
          source={{ uri: routine.photo }}
          style={styles.photo}
        />
      ) : null}
      <Text style={styles.title}>{routine.name}</Text>
      <Text style={styles.description}>
        {count ? `${count} ${count === 1 ? 'ejercicio' : 'ejercicios'}` : 'Sin ejercicios'}
      </Text>
      <View style={styles.actions}>
        <CardAction
          accessibilityLabel={`Editar rutina ${routine.name}`}
          color={colors.primary}
          disabled={disabled}
          label="Editar"
          onPress={onEdit}
        />
        <CardAction
          accessibilityLabel={`Eliminar rutina ${routine.name}`}
          color={colors.error}
          disabled={disabled}
          label={isDeleting ? 'Eliminando...' : 'Eliminar'}
          onPress={onDelete}
        />
      </View>
    </View>
  );
}

/** Acción de texto de la tarjeta ("Editar", "Eliminar"). Alto táctil de 48. */
function CardAction({
  accessibilityLabel,
  color,
  disabled,
  label,
  onPress
}: {
  accessibilityLabel: string;
  color: string;
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, disabled && styles.disabled]}
    >
      <Text style={[styles.actionText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 14,
    padding: 20
  },
  photo: { borderRadius: radius.button, height: 160, marginBottom: 14, width: '100%' },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 8 },
  actions: { flexDirection: 'row', marginTop: 10 },
  action: { justifyContent: 'center', marginRight: 20, minHeight: minTouch },
  actionText: { fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.6 }
});
