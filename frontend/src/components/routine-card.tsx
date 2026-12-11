import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, minTouch, radius } from '../constants/theme';
import type { Routine } from '../lib/api';
import ExerciseThumb from './exercise-thumb';

// Cuántos ejercicios se muestran en la tarjeta (el resto se resume como "y N más").
const MAX_PREVIEW = 3;

type RoutineCardProps = {
  routine: Routine;
  /** Bloquea los botones mientras se guarda, se borra o se está creando otra rutina. */
  disabled: boolean;
  isDeleting: boolean;
  onStart: () => void;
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
  onStart,
  onEdit,
  onDelete
}: RoutineCardProps) {
  const count = routine.exercises?.length ?? 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{routine.name}</Text>
      <Text style={styles.description}>
        {count ? `${count} ${count === 1 ? 'ejercicio' : 'ejercicios'}` : 'Sin ejercicios'}
      </Text>
      {routine.exercises?.slice(0, MAX_PREVIEW).map((exercise, index) => (
        <View key={`${exercise.name}-${index}`} style={styles.exerciseRow}>
          <ExerciseThumb name={exercise.name} photo={exercise.photo} />
          <Text style={styles.exerciseText}>
            {exercise.name} · {exercise.sets} {exercise.sets === 1 ? 'serie' : 'series'}
          </Text>
        </View>
      ))}
      {count > MAX_PREVIEW ? <Text style={styles.more}>y {count - MAX_PREVIEW} más</Text> : null}
      <View style={styles.actions}>
        <CardAction
          accessibilityLabel={`Iniciar rutina ${routine.name}`}
          color={colors.success}
          disabled={disabled || count === 0}
          label="Iniciar"
          onPress={onStart}
        />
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
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 8 },
  exerciseRow: { alignItems: 'center', flexDirection: 'row', marginTop: 12 },
  exerciseText: { color: colors.text, flex: 1, fontSize: 16 },
  more: { color: colors.textSecondary, fontSize: 14, marginTop: 10 },
  actions: { flexDirection: 'row', marginTop: 10 },
  action: { justifyContent: 'center', marginRight: 20, minHeight: minTouch },
  actionText: { fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.6 }
});
