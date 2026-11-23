import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle
} from 'react-native';
import { colors, minTouch, radius } from '../constants/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /**
   * - primary: relleno naranja, acción principal de la pantalla (solo uno por pantalla).
   * - outline: solo borde naranja, acción secundaria importante.
   * - text: sin fondo, acción de bajo énfasis (cancelar, descartar).
   */
  variant?: 'primary' | 'outline' | 'text';
  /** Deshabilitado: no se puede tocar y se ve atenuado (opacidad 0,5). */
  disabled?: boolean;
  /** Cargando: igual que deshabilitado pero con opacidad 0,7. El texto lo cambia quien lo usa ("Guardando..."). */
  loading?: boolean;
  /** Para márgenes desde fuera (el botón no define su propio margen). */
  style?: StyleProp<ViewStyle>;
};

/**
 * Botón reutilizable. Equivale al componente "Botón primario / secundario" del Figma,
 * con sus estados: normal, presionado, deshabilitado y cargando.
 * Usa Pressable porque entrega el estado `pressed` para cambiar el color al tocar.
 */
export default function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style
}: ButtonProps) {
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && {
          backgroundColor: pressed ? colors.primaryPressed : colors.primary
        },
        variant === 'outline' && {
          borderColor: pressed ? colors.primaryPressed : colors.primary,
          borderWidth: 2
        },
        variant === 'text' && styles.textVariant,
        disabled && styles.disabled,
        loading && styles.loading,
        style
      ]}
    >
      <Text
        style={[
          styles.label,
          variant === 'primary' && { color: colors.onPrimary },
          variant === 'outline' && { color: colors.primary },
          variant === 'text' && styles.textVariantLabel
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: radius.button,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 16
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center'
  },
  textVariant: {
    minHeight: minTouch
  },
  textVariantLabel: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '600'
  },
  disabled: {
    opacity: 0.5
  },
  loading: {
    opacity: 0.7
  }
});
