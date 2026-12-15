import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { showAlert } from '../lib/alert';
import { auth } from '../../firebaseConfig';
import { colors, fonts, radius } from '../constants/theme';
import { createWorkout, getLastWorkout, type Routine, type Workout, type WorkoutSet } from '../lib/api';
import Button from './button';
import ExerciseThumb from './exercise-thumb';
import PhotoBackground from './photo-background';

type SetInput = { reps: string; weight: string };

type WorkoutSessionProps = {
  routine: Routine;
  /** Se llama al guardar el entrenamiento o al abandonarlo. */
  onClose: () => void;
};

const toNumber = (text: string) => Number(text.trim().replace(',', '.'));

/** Una serie cuenta como hecha cuando tiene repeticiones válidas. */
const isDone = (set: SetInput) => {
  const reps = toNumber(set.reps);
  return set.reps.trim() !== '' && Number.isInteger(reps) && reps >= 1;
};

/** 75 -> "01:15"; con horas, "1:02:03". */
function formatTime(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mmss = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

const weightOf = (set: SetInput) => (set.weight.trim() === '' ? 0 : toNumber(set.weight));

/**
 * Compara una serie de hoy con la misma serie de la vez anterior.
 *  - más peso (sin bajar repeticiones) o mismo peso con más repeticiones = mejoró
 *  - más peso con menos repeticiones: mejoró solo si la carga total (reps × kg) subió
 */
function compareSet(set: SetInput, before: WorkoutSet): { kind: 'up' | 'same' | 'none'; text: string } {
  const reps = toNumber(set.reps);
  const weight = weightOf(set);
  if (weight > before.weight && reps >= before.reps) return { kind: 'up', text: `+${weight - before.weight} kg` };
  if (weight === before.weight && reps > before.reps) return { kind: 'up', text: `+${reps - before.reps} reps` };
  if (weight > before.weight && reps * weight > before.reps * before.weight) return { kind: 'up', text: 'más carga total' };
  if (weight === before.weight && reps === before.reps) return { kind: 'same', text: 'igual' };
  return { kind: 'none', text: '' };
}

/** Resumen final: en cuántas series mejoraste respecto a la vez anterior. Devuelve título y mensaje del aviso. */
function summarize(routine: Routine, inputs: SetInput[][], last: Workout | null, duration: string) {
  const timeText = `Tiempo total: ${duration}.`;
  if (!last) return { title: '¡Rutina terminada!', message: `${timeText} Es tu primer registro: la próxima vez te mostramos cómo vas.` };

  let compared = 0;
  let up = 0;
  const lines: string[] = [];
  routine.exercises.forEach((exercise, i) => {
    const before = last.exercises.find((e) => e.name === exercise.name);
    if (!before) return;
    let exerciseUp = 0;
    inputs[i].forEach((set, j) => {
      if (!before.sets[j]) return;
      compared += 1;
      if (compareSet(set, before.sets[j]).kind === 'up') exerciseUp += 1;
    });
    up += exerciseUp;
    if (exerciseUp) lines.push(`${exercise.name}: mejoraste en ${exerciseUp} ${exerciseUp === 1 ? 'serie' : 'series'}`);
  });

  if (up > 0) {
    return { title: '¡Mejoraste!', message: `Superaste la vez anterior en ${up} de ${compared} series.\n\n${lines.join('\n')}\n\n${timeText}` };
  }
  return { title: '¡Rutina terminada!', message: `No superaste la vez anterior esta vez, pero sumaste otro entrenamiento. La próxima la superas.\n\n${timeText}` };
}

/**
 * Entrenamiento en curso: cronómetro, progreso y una fila por serie para anotar repeticiones y peso.
 * A la izquierda de cada serie se ve lo que se hizo la vez anterior ("--" si no hay).
 */
export default function WorkoutSession({ routine, onClose }: WorkoutSessionProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [last, setLast] = useState<Workout | null>(null);
  const [inputs, setInputs] = useState<SetInput[][]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // --- Cronómetro: se calcula desde la hora de inicio, así no se atrasa si la app se pausa un momento ---
  const [startedAt] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  // --- Efectos "en vivo": el punto pulsa y la barra de progreso se llena con animación ---
  const [pulse] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const totalSets = inputs.reduce((sum, sets) => sum + sets.length, 0);
  const doneSets = inputs.reduce((sum, sets) => sum + sets.filter(isDone).length, 0);
  const ratio = totalSets ? doneSets / totalSets : 0;
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(progress, { toValue: ratio, duration: 300, useNativeDriver: false }).start();
  }, [progress, ratio]);

  // Las series de la vez anterior de un ejercicio (se busca por nombre, por si se cambió el orden).
  const lastSets = (name: string) => last?.exercises.find((e) => e.name === name)?.sets ?? [];

  useEffect(() => {
    let active = true;
    (async () => {
      let previous: Workout | null = null;
      try {
        const user = auth.currentUser;
        if (!user) throw new Error('Inicia sesión para entrenar.');
        previous = await getLastWorkout(await user.getIdToken(), routine._id);
      } catch {
        // Sin la vez anterior se puede entrenar igual: la columna "Anterior" mostrará "--".
      }
      if (!active) return;
      setLast(previous);
      setInputs(
        routine.exercises.map((exercise) => {
          const before = previous?.exercises.find((e) => e.name === exercise.name)?.sets ?? [];
          return Array.from({ length: exercise.sets }, (_, i) => ({
            reps: '',
            weight: String(before[i]?.weight ?? exercise.weightKg ?? 0)
          }));
        })
      );
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [routine]);

  const setValue = (exercise: number, set: number, field: keyof SetInput, value: string) => {
    setInputs((current) =>
      current.map((sets, i) =>
        i === exercise ? sets.map((s, j) => (j === set ? { ...s, [field]: value } : s)) : sets
      )
    );
  };

  const handleFinish = async () => {
    // Misma regla que el servidor: repeticiones enteras de 1 a 999 y peso de 0 a 9999.
    for (let i = 0; i < inputs.length; i++) {
      for (let j = 0; j < inputs[i].length; j++) {
        const weight = inputs[i][j].weight.trim() === '' ? 0 : toNumber(inputs[i][j].weight);
        if (!isDone(inputs[i][j]) || toNumber(inputs[i][j].reps) > 999 || !(weight >= 0 && weight <= 9999)) {
          setErrorMessage(
            `Revisa la serie ${j + 1} de ${routine.exercises[i].name}: repeticiones de 1 a 999 y peso de 0 a 9999.`
          );
          return;
        }
      }
    }

    setErrorMessage('');
    setIsSaving(true);
    const duration = formatTime(Math.floor((Date.now() - startedAt) / 1000));
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Inicia sesión para guardar el entrenamiento.');
      await createWorkout(
        await user.getIdToken(),
        routine._id,
        inputs.map((sets) => ({
          sets: sets.map((s) => ({
            reps: toNumber(s.reps),
            weight: s.weight.trim() === '' ? 0 : toNumber(s.weight)
          }))
        }))
      );
      const { title, message } = summarize(routine, inputs, last, duration);
      showAlert(title, message, [{ text: 'OK', onPress: onClose }]);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSaving(false);
    }
  };

  const confirmCancel = () =>
    showAlert('Salir del entrenamiento', 'Se perderán las repeticiones que anotaste.', [
      { text: 'Seguir', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: onClose }
    ]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      {/* Encabezado fijo: siempre se ve en qué rutina estás, cuánto llevas y cuánto avanzaste. */}
      <View style={styles.header}>
        <PhotoBackground dim={0.72} position="top" source={require('../../assets/images/foto-entrenamiento.jpg')} />
        <View style={styles.liveRow}>
          <View style={styles.dotBox}>
            <Animated.View
              style={[
                styles.dotPulse,
                {
                  opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
                  transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }]
                }
              ]}
            />
            <View style={styles.dot} />
          </View>
          <Text style={styles.liveText}>EN VIVO</Text>
        </View>
        <Text numberOfLines={1} style={styles.routineName}>
          {routine.name}
        </Text>
        <Text accessibilityLabel={`Tiempo transcurrido ${formatTime(elapsed)}`} style={styles.timer}>
          {formatTime(elapsed)}
        </Text>
        <View style={styles.track}>
          <Animated.View
            style={[
              styles.bar,
              { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {doneSets} de {totalSets} {totalSets === 1 ? 'serie' : 'series'}
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {routine.exercises.map((exercise, i) => {
            const done = inputs[i]?.filter(isDone).length ?? 0;
            const complete = done === exercise.sets;
            return (
              <View key={`${exercise.name}-${i}`} style={[styles.card, complete && styles.cardDone]}>
                <View style={styles.exerciseHeader}>
                  <ExerciseThumb name={exercise.name} photo={exercise.photo} />
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <Text style={[styles.exerciseCount, complete && styles.exerciseCountDone]}>
                    {done}/{exercise.sets}
                  </Text>
                </View>

                <View style={styles.setRow}>
                  <Text style={[styles.colHead, styles.colSet]}>SERIE</Text>
                  <Text style={[styles.colHead, styles.colPrev]}>ANTERIOR</Text>
                  <Text style={[styles.colHead, styles.colInput]}>REPS</Text>
                  <Text style={[styles.colHead, styles.colInput]}>KG</Text>
                </View>

                {inputs[i]?.map((set, j) => {
                  const before = lastSets(exercise.name)[j];
                  const ready = isDone(set);
                  const change = ready && before ? compareSet(set, before) : null;
                  return (
                    <View key={j} style={[styles.setRow, styles.setRowBody, ready && styles.setRowDone]}>
                      <View style={styles.colSet}>
                        <View style={[styles.badge, ready && styles.badgeDone]}>
                          <Text style={[styles.badgeText, ready && styles.badgeTextDone]}>
                            {ready ? '✓' : j + 1}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.colPrev}>
                        <Text style={styles.prev}>{before ? `${before.reps} × ${before.weight} kg` : '--'}</Text>
                        {/* Aviso en vivo: se compara esta serie con la misma serie de la vez anterior. */}
                        {change?.kind === 'up' ? <Text style={styles.better}>▲ {change.text} ¡mejoraste!</Text> : null}
                        {change?.kind === 'same' ? <Text style={styles.same}>= igual</Text> : null}
                      </View>
                      <TextInput
                        accessibilityLabel={`Repeticiones de la serie ${j + 1} de ${exercise.name}`}
                        keyboardType="number-pad"
                        maxLength={3}
                        onChangeText={(v) => setValue(i, j, 'reps', v)}
                        placeholder="0"
                        placeholderTextColor={colors.placeholder}
                        style={[styles.input, styles.colInput, ready && styles.inputDone]}
                        value={set.reps}
                      />
                      <TextInput
                        accessibilityLabel={`Peso en kilos de la serie ${j + 1} de ${exercise.name}`}
                        keyboardType="decimal-pad"
                        maxLength={6}
                        onChangeText={(v) => setValue(i, j, 'weight', v)}
                        placeholder="0"
                        placeholderTextColor={colors.placeholder}
                        style={[styles.input, styles.colInput, ready && styles.inputDone]}
                        value={set.weight}
                      />
                    </View>
                  );
                })}
              </View>
            );
          })}

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
          <Button
            label={isSaving ? 'Guardando...' : 'Terminar rutina'}
            loading={isSaving}
            onPress={handleFinish}
            style={styles.finish}
          />
          <Button label="Salir sin guardar" disabled={isSaving} onPress={confirmCancel} variant="text" />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  header: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 16,
    paddingHorizontal: 24,
    overflow: 'hidden',
    paddingTop: 56
  },
  liveRow: { alignItems: 'center', flexDirection: 'row' },
  dotBox: { alignItems: 'center', height: 14, justifyContent: 'center', marginRight: 8, width: 14 },
  dot: { backgroundColor: colors.primary, borderRadius: 5, height: 10, width: 10 },
  dotPulse: { backgroundColor: colors.primary, borderRadius: 5, height: 10, position: 'absolute', width: 10 },
  liveText: { color: colors.primary, fontSize: 13, fontWeight: '700', letterSpacing: 2 },
  routineName: { color: colors.text, fontFamily: fonts.display, fontSize: 34, marginTop: 6 },
  timer: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 52,
    fontVariant: ['tabular-nums'],
    marginTop: 2
  },
  track: {
    backgroundColor: colors.input,
    borderRadius: 4,
    height: 8,
    marginTop: 8,
    overflow: 'hidden'
  },
  bar: { backgroundColor: colors.success, borderRadius: 4, height: 8 },
  progressText: { color: colors.textSecondary, fontSize: 14, marginTop: 8 },
  loader: { marginTop: 32 },
  content: { paddingBottom: 40, paddingHorizontal: 24, paddingTop: 8 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 16,
    padding: 16
  },
  cardDone: { borderColor: colors.success },
  exerciseHeader: { alignItems: 'center', flexDirection: 'row', marginBottom: 12 },
  exerciseName: { color: colors.text, flex: 1, fontSize: 18, fontWeight: '700' },
  exerciseCount: { color: colors.textSecondary, fontSize: 16, fontWeight: '700' },
  exerciseCountDone: { color: colors.success },
  setRow: { alignItems: 'center', flexDirection: 'row' },
  setRowBody: { borderRadius: radius.button, marginTop: 8, paddingVertical: 4 },
  setRowDone: { backgroundColor: 'rgba(61, 220, 132, 0.10)' },
  colHead: { color: colors.textSecondary, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  colSet: { alignItems: 'center', textAlign: 'center', width: 52 },
  colPrev: { alignItems: 'center', flex: 1.4, textAlign: 'center' },
  colInput: { flex: 1, marginHorizontal: 4, textAlign: 'center' },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    width: 28
  },
  badgeDone: { backgroundColor: colors.success },
  badgeText: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
  badgeTextDone: { color: colors.onPrimary },
  prev: { color: colors.textSecondary, fontSize: 14 },
  better: { color: colors.success, fontSize: 12, fontWeight: '700', marginTop: 2 },
  same: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  input: {
    backgroundColor: colors.input,
    borderColor: colors.inputBorder,
    borderRadius: radius.button,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    minHeight: 48
  },
  inputDone: { borderColor: colors.success },
  error: { color: colors.error, fontSize: 14, marginTop: 16 },
  finish: { marginTop: 20 }
});
