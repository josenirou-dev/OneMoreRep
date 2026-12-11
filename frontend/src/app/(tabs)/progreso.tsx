import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { auth } from '../../../firebaseConfig';
import Greeting from '../../components/greeting';
import { PhotoHero } from '../../components/photo-background';
import { ProgressIllustration } from '../../components/illustrations';
import { colors, fonts, radius } from '../../constants/theme';
import { getWorkouts, type Workout } from '../../lib/api';
import { getRecords, getStats, workoutTotals } from '../../lib/progress-utils';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });

/** Pantalla "Progreso": resumen, récords personales e historial de entrenamientos. */
export default function ProgressScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const load = useCallback(async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Inicia sesión para ver tu progreso.');
      setWorkouts(await getWorkouts(await user.getIdToken()));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Se vuelve a cargar cada vez que se entra a la pestaña, así aparece el entrenamiento recién terminado.
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const stats = getStats(workouts);
  const records = getRecords(workouts);

  return (
    <FlatList
      contentContainerStyle={styles.content}
      data={isLoading ? [] : workouts}
      keyExtractor={(workout) => workout._id}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={load} tintColor={colors.primary} />}
      ListHeaderComponent={
        <>
          <StatusBar style="light" />
          <PhotoHero source={require('../../../assets/images/foto-progreso.jpg')}>
            <Greeting subtitle={stats.streak > 0 ? `Llevas ${stats.streak} ${stats.streak === 1 ? 'día' : 'días'} seguidos` : 'Cada entrenamiento suma.'} />
          </PhotoHero>
          <Text style={styles.title}>Tu progreso</Text>
          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          {workouts.length > 0 && !isLoading ? (
            <>
              <View style={styles.statsRow}>
                <Stat label="Esta semana" value={String(stats.week)} />
                <Stat label={stats.streak === 1 ? 'Día seguido' : 'Días seguidos'} value={String(stats.streak)} />
                <Stat label="Repeticiones" value={String(stats.totalReps)} />
              </View>

              <Text style={styles.sectionTitle}>Récords personales</Text>
              <View style={styles.card}>
                {records.map((record, index) => (
                  <View key={record.name} style={[styles.recordRow, index > 0 && styles.recordDivider]}>
                    <Text style={styles.recordName}>{record.name}</Text>
                    <Text style={styles.recordValue}>
                      {record.weight > 0 ? `${record.weight} kg × ${record.reps}` : `${record.reps} reps`}
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Historial</Text>
            </>
          ) : null}
        </>
      }
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : errorMessage ? undefined : (
          <View style={styles.card}>
            <ProgressIllustration />
            <Text style={[styles.cardTitle, styles.centered]}>Cada repetición cuenta</Text>
            <Text style={[styles.description, styles.centered]}>
              Termina una rutina desde la pestaña Rutinas y tu progreso aparecerá aquí.
            </Text>
          </View>
        )
      }
      renderItem={({ item }) => {
        const totals = workoutTotals(item);
        return (
          <View style={styles.card}>
            <View style={styles.historyHeader}>
              <Text style={styles.cardTitle}>{item.routineName}</Text>
              <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
            </View>
            <Text style={styles.description}>
              {item.exercises.length} {item.exercises.length === 1 ? 'ejercicio' : 'ejercicios'} · {totals.sets}{' '}
              series · {totals.reps} repeticiones
            </Text>
          </View>
        );
      }}
    />
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: colors.background,
    flexGrow: 1,
    paddingBottom: 32,
    paddingHorizontal: 24,
    paddingTop: 72
  },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 38, marginTop: 20 },
  error: { color: colors.error, fontSize: 14, marginTop: 16 },
  loader: { marginTop: 24 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  stat: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 16
  },
  centered: { textAlign: 'center' },
  statValue: { color: colors.primary, fontFamily: fonts.display, fontSize: 40 },
  statLabel: { color: colors.textSecondary, fontSize: 12, marginTop: 2, textAlign: 'center' },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 28 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 14,
    padding: 20
  },
  cardTitle: { color: colors.text, flexShrink: 1, fontSize: 20, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 8 },
  historyHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  date: { color: colors.textSecondary, fontSize: 14, marginLeft: 12 },
  recordRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  recordDivider: { borderTopColor: colors.border, borderTopWidth: 1 },
  recordName: { color: colors.text, flexShrink: 1, fontSize: 16 },
  recordValue: { color: colors.success, fontSize: 16, fontWeight: '700', marginLeft: 12 }
});
