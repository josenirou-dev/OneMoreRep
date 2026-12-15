import { onAuthStateChanged, signOut, updateProfile } from 'firebase/auth';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { auth } from '../../../firebaseConfig';
import Button from '../../components/button';
import { colors, fonts, minTouch, radius } from '../../constants/theme';
import { getProfile, saveProfile, type Goal, type Level } from '../../lib/api';

const GOALS: { value: Goal; label: string }[] = [
  { value: 'muscle', label: 'Ganar músculo' },
  { value: 'fat', label: 'Perder grasa' },
  { value: 'strength', label: 'Ganar fuerza' },
  { value: 'maintain', label: 'Mantenerme' }
];
const LEVELS: { value: Level; label: string }[] = [
  { value: 'beginner', label: 'Principiante' },
  { value: 'intermediate', label: 'Intermedio' },
  { value: 'advanced', label: 'Avanzado' }
];
const DAYS = [1, 2, 3, 4, 5, 6, 7];

/** Texto vacío = sin dato (null); si no es un número, NaN (se rechaza al validar). */
const toNumber = (text: string) => (text.trim() === '' ? null : Number(text.trim().replace(',', '.')));

/** Pantalla "Perfil": datos deportivos del usuario (estatura, peso, objetivo...) y cierre de sesión. */
export default function ProfileScreen() {
  const user = auth.currentUser; // usuario con sesión iniciada en Firebase

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [name, setName] = useState(user?.displayName ?? '');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState<Goal | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [weeklyDays, setWeeklyDays] = useState<number | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoadError('');
    setIsLoading(true);
    try {
      const current = auth.currentUser;
      if (!current) throw new Error('Inicia sesión para ver tu perfil.');
      const profile = await getProfile(await current.getIdToken());
      setName(profile.displayName ?? current.displayName ?? current.email?.split('@')[0] ?? '');
      setHeight(profile.heightCm === null ? '' : String(profile.heightCm));
      setWeight(profile.weightKg === null ? '' : String(profile.weightKg));
      setGoal(profile.goal);
      setLevel(profile.level);
      setWeeklyDays(profile.weeklyDays);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Se carga al abrir la pestaña y cuando cambia la sesión (no al volver a ella, para no pisar lo que se esté editando).
  useEffect(() => onAuthStateChanged(auth, () => void loadProfile()), [loadProfile]);

  const heightValue = toNumber(height);
  const weightValue = toNumber(weight);
  const bmi =
    heightValue && weightValue && heightValue >= 100 && weightValue >= 20
      ? weightValue / (heightValue / 100) ** 2
      : null;

  const handleSave = async () => {
    // Mismos límites que valida el servidor.
    if (!name.trim()) return setMessage({ text: 'Escribe tu nombre.', isError: true });
    if (heightValue !== null && !(Number.isInteger(heightValue) && heightValue >= 100 && heightValue <= 250)) {
      return setMessage({ text: 'La estatura debe ser un número entero entre 100 y 250 cm.', isError: true });
    }
    if (weightValue !== null && !(weightValue >= 20 && weightValue <= 400)) {
      return setMessage({ text: 'El peso debe estar entre 20 y 400 kg.', isError: true });
    }

    setMessage(null);
    setIsSaving(true);
    try {
      if (!user) throw new Error('Inicia sesión para guardar tu perfil.');
      const saved = await saveProfile(await user.getIdToken(), {
        displayName: name.trim(),
        heightCm: heightValue,
        weightKg: weightValue,
        goal,
        level,
        weeklyDays
      });
      // El saludo de las otras pestañas lee el nombre de la cuenta de Firebase.
      if (saved.displayName && saved.displayName !== user.displayName) {
        await updateProfile(user, { displayName: saved.displayName });
      }
      setMessage({ text: 'Perfil guardado.', isError: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : String(error), isError: true });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      // Al cerrar sesión, src/app/_layout.tsx lo detecta y vuelve a la pantalla de Login.
      await signOut(auth);
    } catch (error) {
      setMessage({
        text: `No se pudo cerrar la sesión: ${error instanceof Error ? error.message : String(error)}`,
        isError: true
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <StatusBar style="light" />
      <View style={styles.header}>
        <View accessible={false} style={styles.avatar}>
          <Text style={styles.initial}>{(name.trim() || user?.email || '?').charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.headerTexts}>
          <Text numberOfLines={1} style={styles.title}>
            {name.trim() || 'Tu perfil'}
          </Text>
          <Text numberOfLines={1} style={styles.email}>
            {user?.email}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        <>
          {loadError ? (
            <View style={styles.card}>
              <Text style={styles.error}>{loadError}</Text>
              <Button label="Reintentar" onPress={loadProfile} variant="outline" style={styles.spaced} />
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mis datos</Text>

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              accessibilityLabel="Nombre"
              maxLength={80}
              onChangeText={setName}
              placeholder="Tu nombre"
              placeholderTextColor={colors.placeholder}
              style={styles.input}
              value={name}
            />

            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>Estatura (cm)</Text>
                <TextInput
                  accessibilityLabel="Estatura en centímetros"
                  keyboardType="number-pad"
                  maxLength={3}
                  onChangeText={setHeight}
                  placeholder="Ej. 175"
                  placeholderTextColor={colors.placeholder}
                  style={styles.input}
                  value={height}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>Peso (kg)</Text>
                <TextInput
                  accessibilityLabel="Peso en kilos"
                  keyboardType="decimal-pad"
                  maxLength={5}
                  onChangeText={setWeight}
                  placeholder="Ej. 72.5"
                  placeholderTextColor={colors.placeholder}
                  style={styles.input}
                  value={weight}
                />
              </View>
            </View>
            {bmi ? <Text style={styles.bmi}>IMC: {bmi.toFixed(1)}</Text> : null}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Mi entrenamiento</Text>

            <Text style={styles.label}>Objetivo</Text>
            <Chips onChange={setGoal} options={GOALS} value={goal} />

            <Text style={styles.label}>Nivel</Text>
            <Chips onChange={setLevel} options={LEVELS} value={level} />

            <Text style={styles.label}>Días de entrenamiento por semana</Text>
            <Chips
              onChange={setWeeklyDays}
              options={DAYS.map((d) => ({ value: d, label: String(d) }))}
              value={weeklyDays}
            />
          </View>

          {message ? <Text style={message.isError ? styles.error : styles.success}>{message.text}</Text> : null}
          <Button
            label={isSaving ? 'Guardando...' : 'Guardar perfil'}
            loading={isSaving}
            onPress={handleSave}
            style={styles.spaced}
          />
          <Button
            label={isSigningOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
            loading={isSigningOut}
            onPress={handleSignOut}
            variant="text"
          />
        </>
      )}
    </ScrollView>
  );
}

/** Fila de opciones de una sola elección; tocar la opción elegida otra vez la quita. */
function Chips<T extends string | number>({
  options,
  value,
  onChange
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <View style={styles.chips}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={option.value}
            onPress={() => onChange(selected ? null : option.value)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: colors.background,
    flexGrow: 1,
    paddingBottom: 40,
    paddingHorizontal: 24,
    paddingTop: 72
  },
  header: { alignItems: 'center', flexDirection: 'row' },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 36,
    height: 72,
    justifyContent: 'center',
    marginRight: 16,
    width: 72
  },
  initial: { color: colors.onPrimary, fontFamily: fonts.display, fontSize: 40 },
  headerTexts: { flex: 1 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 34 },
  email: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },
  loader: { marginTop: 32 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 20,
    padding: 20
  },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  label: { color: colors.textSecondary, fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 16 },
  input: {
    backgroundColor: colors.input,
    borderColor: colors.inputBorder,
    borderRadius: radius.button,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 14
  },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  bmi: { color: colors.secondary, fontSize: 14, fontWeight: '700', marginTop: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderColor: colors.inputBorder,
    borderRadius: radius.chip,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: minTouch,
    minWidth: 48,
    paddingHorizontal: 14
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 15 },
  chipTextSelected: { color: colors.onPrimary, fontWeight: '700' },
  error: { color: colors.error, fontSize: 14, marginTop: 16 },
  success: { color: colors.success, fontSize: 14, marginTop: 16 },
  spaced: { marginTop: 20 }
});
