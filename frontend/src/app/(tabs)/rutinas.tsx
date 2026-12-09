import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { auth } from '../../../firebaseConfig';
import Button from '../../components/button';
import ExerciseForm from '../../components/exercise-form';
import RoutineCard from '../../components/routine-card';
import { colors, fonts, minTouch, radius } from '../../constants/theme';
import {
  createRoutine,
  deleteRoutine,
  getRoutines,
  updateRoutine,
  type Routine,
  type RoutineExercise
} from '../../lib/api';
import {
  exerciseToFormValues,
  getLoadTypeLabel,
  MAX_EXERCISES,
  MAX_NAME_LENGTH,
  type ValidExercise
} from '../../lib/routine-utils';

/**
 * Pasos de crear o editar una rutina (dentro de esta misma pantalla):
 *   null        -> no se está creando nada (se ve el botón "Crear rutina")
 *   'name'      -> paso 1: elegir el nombre
 *   'exercises' -> paso 2: agregar o editar ejercicios
 */
type CreationStep = 'name' | 'exercises' | null;

/** Convierte cualquier error en texto para mostrar al usuario. */
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Todas las llamadas a la API necesitan el token de Firebase del usuario.
 * Si no hay sesión, lanza un error con el mensaje que se mostrará en pantalla.
 */
async function getIdToken(messageWithoutSession: string) {
  const user = auth.currentUser;
  if (!user) throw new Error(messageWithoutSession);
  return user.getIdToken();
}

/** Pantalla "Rutinas": lista las rutinas del usuario y permite crear, editar y eliminar. */
export default function RoutinesScreen() {
  // --- Datos que vienen del servidor ---
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- Estado del formulario de crear / editar ---
  const [creationStep, setCreationStep] = useState<CreationStep>(null);
  const [editingRoutineId, setEditingRoutineId] = useState<string | null>(null); // null = se está creando
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | null>(null); // data URI JPEG o null
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [editingExerciseIndex, setEditingExerciseIndex] = useState<number | null>(null);

  // --- Estado de las acciones ---
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingRoutineId, setDeletingRoutineId] = useState<string | null>(null);

  const isEditing = editingRoutineId !== null;
  // Mientras algo está en curso se bloquean los botones de las tarjetas.
  const cardsLocked = deletingRoutineId !== null || isSaving || creationStep !== null;

  // ---------- Cargar rutinas ----------

  const loadRoutines = useCallback(async () => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const idToken = await getIdToken('Inicia sesión para ver tus rutinas.');
      setRoutines(await getRoutines(idToken));
    } catch (error) {
      setErrorMessage(messageOf(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Se vuelve a cargar cada vez que Firebase informa un cambio de sesión (incluida la primera vez).
  useEffect(() => onAuthStateChanged(auth, () => void loadRoutines()), [loadRoutines]);

  // ---------- Crear / editar: navegación entre pasos ----------

  /** Deja el formulario como al principio. */
  const resetCreation = () => {
    setCreationStep(null);
    setEditingRoutineId(null);
    setName('');
    setPhoto(null);
    setExercises([]);
    setEditingExerciseIndex(null);
    setErrorMessage('');
  };

  const handleStartCreation = () => {
    resetCreation();
    setCreationStep('name');
  };

  const handleEditRoutine = (routine: Routine) => {
    resetCreation();
    setEditingRoutineId(routine._id);
    setName(routine.name);
    setPhoto(routine.photo ?? null);
    setExercises(routine.exercises ?? []);
    setCreationStep('name');
  };

  const handleContinueToExercises = () => {
    if (!name.trim()) {
      setErrorMessage('Escribe un nombre para la rutina.');
      return;
    }
    setErrorMessage('');
    setCreationStep('exercises');
  };

  // ---------- Foto (funcionalidad nativa: cámara o galería) ----------

  /** Abre la cámara o la galería. Si el usuario rechaza el permiso, solo muestra un aviso. */
  const pickPhoto = async (source: 'camera' | 'library') => {
    setErrorMessage('');
    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage(
          source === 'camera'
            ? 'Sin permiso de cámara no se puede tomar la foto. Puedes activarlo en los ajustes del teléfono.'
            : 'Sin permiso de galería no se puede elegir la foto. Puedes activarlo en los ajustes del teléfono.'
        );
        return;
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.2, // calidad baja: la foto se guarda en Mongo como base64
        base64: true
      };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      const base64 = result.assets[0].base64;
      if (!base64 || base64.length > 600000) {
        setErrorMessage('La foto es muy pesada. Prueba con otra o recórtala.');
        return;
      }
      setPhoto(`data:image/jpeg;base64,${base64}`);
    } catch (error) {
      setErrorMessage(messageOf(error));
    }
  };

  // ---------- Ejercicios de la rutina (solo en memoria hasta pulsar "Guardar") ----------

  const addExercise = (exercise: ValidExercise) => {
    if (exercises.length >= MAX_EXERCISES) {
      setErrorMessage(`Puedes agregar hasta ${MAX_EXERCISES} ejercicios por rutina.`);
      return;
    }
    setErrorMessage('');
    setExercises((current) => [...current, { ...exercise, imageKey: null }]);
  };

  const saveExerciseEdit = (index: number, exercise: ValidExercise) => {
    // Se conserva el resto de datos del ejercicio (p. ej. imageKey) y solo se pisan los editados.
    setExercises((current) =>
      current.map((item, i) => (i === index ? { ...item, ...exercise } : item))
    );
    setEditingExerciseIndex(null);
  };

  const removeExercise = (index: number) => {
    setExercises((current) => current.filter((_, i) => i !== index));
    // Mantener coherente cuál ejercicio se está editando después de quitar uno.
    setEditingExerciseIndex((editing) => {
      if (editing === null) return null;
      if (editing === index) return null;
      return editing > index ? editing - 1 : editing;
    });
  };

  // ---------- Guardar y eliminar (llamadas a la API) ----------

  const handleSaveRoutine = async () => {
    const routineName = name.trim();
    if (!routineName) {
      setCreationStep('name');
      setErrorMessage('Escribe un nombre para la rutina.');
      return;
    }

    setErrorMessage('');
    setIsSaving(true);
    try {
      const idToken = await getIdToken('Inicia sesión para crear una rutina.');
      if (editingRoutineId) {
        const updated = await updateRoutine(idToken, editingRoutineId, routineName, exercises, photo);
        // Se reemplaza solo la rutina editada, sin volver a pedir toda la lista.
        setRoutines((current) => current.map((r) => (r._id === updated._id ? updated : r)));
      } else {
        const created = await createRoutine(idToken, routineName, exercises, photo);
        setRoutines((current) => [created, ...current]);
      }
      resetCreation();
    } catch (error) {
      setErrorMessage(messageOf(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRoutine = async (routine: Routine) => {
    setErrorMessage('');
    setDeletingRoutineId(routine._id);
    try {
      const idToken = await getIdToken('Inicia sesión para eliminar una rutina.');
      await deleteRoutine(idToken, routine._id);
      setRoutines((current) => current.filter((r) => r._id !== routine._id));
    } catch (error) {
      setErrorMessage(messageOf(error));
    } finally {
      setDeletingRoutineId(null);
    }
  };

  /** Pide confirmación antes de borrar: eliminar no se puede deshacer. */
  const confirmDeleteRoutine = (routine: Routine) => {
    Alert.alert('Eliminar rutina', `¿Quieres eliminar "${routine.name}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => void handleDeleteRoutine(routine) }
    ]);
  };

  // ---------- Pantalla ----------

  const cancelLabel = isEditing ? 'Cancelar edición' : 'Descartar rutina';

  /** Paso 1: nombre de la rutina. */
  const nameStep = (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{isEditing ? 'Editar rutina' : 'Crear rutina'}</Text>
      <Text style={styles.description}>
        {isEditing ? 'Modifica el nombre de la rutina.' : 'Primero, elige un nombre.'}
      </Text>
      <TextInput
        accessibilityLabel="Nombre de la rutina"
        autoCapitalize="sentences"
        maxLength={MAX_NAME_LENGTH}
        onChangeText={setName}
        onSubmitEditing={handleContinueToExercises}
        placeholder="Ej. Tren superior"
        placeholderTextColor={colors.placeholder}
        returnKeyType="next"
        style={styles.input}
        value={name}
      />
      {photo ? <Image source={{ uri: photo }} style={styles.photo} /> : null}
      <Button
        label="Tomar foto"
        onPress={() => void pickPhoto('camera')}
        variant="text"
        style={styles.spaced}
      />
      <Button label="Elegir de la galería" onPress={() => void pickPhoto('library')} variant="text" />
      {photo ? <Button label="Quitar foto" onPress={() => setPhoto(null)} variant="text" /> : null}
      <Button label="Continuar" onPress={handleContinueToExercises} style={styles.spaced} />
      <Button label={cancelLabel} onPress={resetCreation} variant="text" />
    </View>
  );

  /** Paso 2: ejercicios de la rutina. */
  const exercisesStep = (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{name.trim()}</Text>
      <Text style={styles.description}>
        {isEditing
          ? 'Edita los ejercicios y las series de esta rutina.'
          : 'Agrega ejercicios y la cantidad de series para cada uno. También puedes guardar la rutina solo con su nombre.'}
      </Text>

      {exercises.map((exercise, index) => (
        <View key={`${exercise.name}-${index}`} style={styles.exerciseItem}>
          {editingExerciseIndex === index ? (
            <ExerciseForm
              initialValues={exerciseToFormValues(exercise)}
              submitLabel="Guardar cambios"
              submitVariant="primary"
              onSubmit={(edited) => saveExerciseEdit(index, edited)}
              onCancel={() => setEditingExerciseIndex(null)}
            />
          ) : (
            <View style={styles.exerciseRow}>
              <View style={styles.exerciseDetails}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <Text style={styles.exerciseSets}>
                  {exercise.sets} {exercise.sets === 1 ? 'serie' : 'series'} ·{' '}
                  {getLoadTypeLabel(exercise.loadType, exercise.weightKg)}
                </Text>
              </View>
              <View style={styles.exerciseActions}>
                <Button
                  label="Editar"
                  onPress={() => setEditingExerciseIndex(index)}
                  variant="text"
                  style={styles.rowAction}
                />
                <Button
                  label="Quitar"
                  onPress={() => removeExercise(index)}
                  variant="text"
                  style={styles.rowAction}
                />
              </View>
            </View>
          )}
        </View>
      ))}

      {/* Formulario para agregar: solo si hay lugar y no se está editando otro ejercicio. */}
      {exercises.length < MAX_EXERCISES && editingExerciseIndex === null ? (
        <ExerciseForm submitLabel="Agregar ejercicio" onSubmit={addExercise} />
      ) : null}

      <Button
        label={isSaving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar rutina'}
        loading={isSaving}
        disabled={editingExerciseIndex !== null}
        onPress={handleSaveRoutine}
        style={styles.spaced}
      />
      <Button
        label="Volver al nombre"
        disabled={isSaving}
        onPress={() => {
          setErrorMessage('');
          setCreationStep('name');
        }}
        variant="text"
      />
      <Button label={cancelLabel} disabled={isSaving} onPress={resetCreation} variant="text" />
    </View>
  );

  /**
   * FlatList (y no ScrollView + map) porque solo dibuja las tarjetas visibles en pantalla:
   * con muchas rutinas sigue siendo fluida. Lo que va ARRIBA de la lista (título, formulario,
   * errores) se pasa como ListHeaderComponent, y el estado vacío como ListEmptyComponent.
   */
  return (
    <FlatList
      contentContainerStyle={styles.content}
      data={isLoading ? [] : routines}
      keyboardShouldPersistTaps="handled"
      keyExtractor={(routine) => routine._id}
      refreshControl={
        // Deslizar hacia abajo vuelve a cargar las rutinas.
        <RefreshControl refreshing={isLoading} onRefresh={loadRoutines} tintColor={colors.primary} />
      }
      ListHeaderComponent={
        <>
          <StatusBar style="light" />
          <Text style={styles.eyebrow}>ONEMOREREP</Text>
          <Text style={styles.title}>Tus rutinas {routines.length}</Text>

          {creationStep === null ? (
            <Button label="Crear rutina" onPress={handleStartCreation} style={styles.createButton} />
          ) : creationStep === 'name' ? (
            nameStep
          ) : (
            exercisesStep
          )}

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
          <Text style={styles.sectionTitle}>Tus entrenamientos</Text>
        </>
      }
      ListEmptyComponent={
        isLoading ? (
          <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Aún no tienes rutinas</Text>
            <Text style={styles.description}>Crea una rutina arriba y aparecerá aquí.</Text>
          </View>
        )
      }
      renderItem={({ item }) => (
        <RoutineCard
          routine={item}
          disabled={cardsLocked}
          isDeleting={deletingRoutineId === item._id}
          onEdit={() => handleEditRoutine(item)}
          onDelete={() => confirmDeleteRoutine(item)}
        />
      )}
    />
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
  eyebrow: { color: colors.primary, fontSize: 13, fontWeight: '700', letterSpacing: 2 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 38, marginTop: 8 },
  photo: { borderRadius: radius.button, height: 160, marginTop: 16, width: '100%' },
  createButton: { marginTop: 24 },
  spaced: { marginTop: 14 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 24,
    padding: 20
  },
  cardTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 16, lineHeight: 24, marginTop: 8 },
  input: {
    backgroundColor: colors.input,
    borderColor: colors.inputBorder,
    borderRadius: radius.button,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    marginTop: 16,
    minHeight: 52,
    paddingHorizontal: 14
  },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 32 },
  exerciseItem: { borderBottomColor: colors.border, borderBottomWidth: 1, paddingVertical: 14 },
  exerciseRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  exerciseDetails: { flex: 1 },
  exerciseName: { color: colors.text, fontSize: 16, fontWeight: '700' },
  exerciseSets: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
  exerciseActions: { alignItems: 'center', flexDirection: 'row' },
  rowAction: { minHeight: minTouch, paddingHorizontal: 8 },
  error: { color: colors.error, fontSize: 14, marginTop: 16 },
  loader: { marginTop: 24 }
});
