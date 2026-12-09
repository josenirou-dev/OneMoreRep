import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, minTouch, radius } from '../constants/theme';
import { pickPhoto } from '../lib/pick-photo';
import {
  MAX_NAME_LENGTH,
  validateExercise,
  type ExerciseFormValues,
  type ValidExercise
} from '../lib/routine-utils';
import Button from './button';

const EMPTY_VALUES: ExerciseFormValues = {
  name: '',
  sets: '3',
  weightKg: '',
  usesBodyweight: false,
  usesWeights: false,
  photo: null
};

type ExerciseFormProps = {
  /** Valores iniciales: si se pasan, el formulario EDITA un ejercicio; si no, AGREGA uno nuevo. */
  initialValues?: ExerciseFormValues;
  submitLabel: string;
  /** "primary" para guardar una edición, "outline" para agregar. */
  submitVariant?: 'primary' | 'outline';
  /** Se llama solo si lo escrito es válido. */
  onSubmit: (exercise: ValidExercise) => void;
  /** Si se pasa, aparece el botón "Cancelar". */
  onCancel?: () => void;
};

/**
 * Formulario de un ejercicio (nombre, series y tipo de carga).
 * Se usa para agregar y para editar: antes eran dos bloques casi idénticos con 10 estados.
 * El estado de lo que se escribe vive AQUÍ; el padre solo recibe el ejercicio ya validado.
 */
export default function ExerciseForm({
  initialValues,
  submitLabel,
  submitVariant = 'outline',
  onSubmit,
  onCancel
}: ExerciseFormProps) {
  const [values, setValues] = useState<ExerciseFormValues>(initialValues ?? EMPTY_VALUES);
  const [error, setError] = useState('');

  // Cambia un solo campo sin tocar los demás.
  const setField = <K extends keyof ExerciseFormValues>(key: K, value: ExerciseFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  /** Cámara o galería: la foto del ejercicio es opcional. */
  const handlePhoto = async (source: 'camera' | 'library') => {
    setError('');
    const result = await pickPhoto(source);
    if (!result) return; // el usuario canceló
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setField('photo', result.photo);
  };

  const handleSubmit = () => {
    const result = validateExercise(values);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setError('');
    onSubmit(result.exercise);
    // Al agregar, el formulario queda vacío para el siguiente ejercicio. Al editar, el padre lo cierra.
    if (!initialValues) setValues(EMPTY_VALUES);
  };

  return (
    <View>
      <TextInput
        accessibilityLabel="Nombre del ejercicio"
        autoCapitalize="sentences"
        maxLength={MAX_NAME_LENGTH}
        onChangeText={(text) => setField('name', text)}
        onSubmitEditing={handleSubmit}
        placeholder="Ej. Sentadillas"
        placeholderTextColor={colors.placeholder}
        returnKeyType="done"
        style={styles.input}
        value={values.name}
      />

      <Text style={styles.hint}>Foto (opcional)</Text>
      {values.photo ? <Image source={{ uri: values.photo }} style={styles.photo} /> : null}
      <View style={styles.photoActions}>
        <Button label="Tomar foto" onPress={() => void handlePhoto('camera')} variant="text" />
        <Button label="Galería" onPress={() => void handlePhoto('library')} variant="text" />
        {values.photo ? (
          <Button label="Quitar foto" onPress={() => setField('photo', null)} variant="text" />
        ) : null}
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Series</Text>
        <TextInput
          accessibilityLabel="Cantidad de series"
          keyboardType="number-pad"
          maxLength={2}
          onChangeText={(text) => setField('sets', text)}
          selectTextOnFocus
          style={styles.smallInput}
          value={values.sets}
        />
      </View>

      <Text style={styles.hint}>Tipo de carga (opcional)</Text>
      <View style={styles.chips}>
        <LoadChip
          label="PC"
          selected={values.usesBodyweight}
          onPress={() => setField('usesBodyweight', !values.usesBodyweight)}
        />
        <LoadChip
          label="Kg"
          selected={values.usesWeights}
          onPress={() => setField('usesWeights', !values.usesWeights)}
        />
      </View>

      {values.usesWeights ? (
        <View style={styles.row}>
          <Text style={styles.label}>{values.usesBodyweight ? 'Kg añadidos' : 'Peso'}</Text>
          <TextInput
            accessibilityLabel="Cantidad de carga en kilogramos"
            keyboardType="decimal-pad"
            maxLength={7}
            onChangeText={(text) => setField('weightKg', text)}
            placeholder="Ej. 7,5"
            placeholderTextColor={colors.placeholder}
            selectTextOnFocus
            style={styles.smallInput}
            value={values.weightKg}
          />
          <Text style={styles.unit}>kg</Text>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        label={submitLabel}
        onPress={handleSubmit}
        style={styles.submit}
        variant={submitVariant}
      />
      {onCancel ? <Button label="Cancelar" onPress={onCancel} variant="text" /> : null}
    </View>
  );
}

/**
 * Chip seleccionable (PC o Kg). Equivale al componente "Chip de carga" del Figma:
 * naranja si está seleccionado, gris oscuro si no. `accessibilityRole="checkbox"` lo anuncia
 * como casilla a los lectores de pantalla.
 */
function LoadChip({
  label,
  selected,
  onPress
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14
  },
  label: { color: colors.text, fontSize: 16, fontWeight: '600' },
  unit: { color: colors.textSecondary, fontSize: 16, marginLeft: 8 },
  hint: { color: colors.textSecondary, fontSize: 14, marginTop: 16 },
  smallInput: {
    backgroundColor: colors.input,
    borderColor: colors.inputBorder,
    borderRadius: radius.button,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    minHeight: minTouch,
    paddingHorizontal: 14,
    textAlign: 'center',
    width: 88
  },
  photo: { aspectRatio: 4 / 3, borderRadius: radius.button, marginTop: 8, width: '100%' },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap' },
  chips: { flexDirection: 'row', marginTop: 8 },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderColor: colors.inputBorder,
    borderRadius: radius.chip,
    borderWidth: 1,
    justifyContent: 'center',
    marginRight: 10,
    minHeight: minTouch,
    minWidth: 84,
    paddingHorizontal: 14
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 16, fontWeight: '700' },
  chipTextSelected: { color: colors.onPrimary },
  error: { color: colors.error, fontSize: 14, marginTop: 12 },
  submit: { marginTop: 14 }
});
