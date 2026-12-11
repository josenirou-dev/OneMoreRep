import { Link, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, minTouch } from '../constants/theme';
import Logo from './logo';
import PhotoBackground from './photo-background';

type AuthScreenProps = {
  title: string;
  /** Campos y botón de la pantalla. */
  children: ReactNode;
  /** Texto del pie, p. ej. "¿No tienes cuenta? ". */
  footerText: string;
  /** Texto del enlace del pie, p. ej. "Regístrate". */
  linkLabel: string;
  /** Pantalla a la que lleva el enlace. */
  href: Href;
};

/**
 * Estructura común de Login y Registro: logo, título, formulario y enlace al otro formulario.
 * Está en un solo lugar para no repetir el mismo diseño en las dos pantallas.
 *
 * ScrollView (y no View) porque con el teclado abierto el contenido puede no caber en pantallas pequeñas.
 * `keyboardShouldPersistTaps="handled"` permite tocar un botón sin cerrar antes el teclado.
 */
export default function AuthScreen({ title, children, footerText, linkLabel, href }: AuthScreenProps) {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <PhotoBackground dim={0.72} source={require('../../assets/images/foto-login.jpg')} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Logo />
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <View style={styles.form}>{children}</View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>{footerText}</Text>
          <Link href={href} style={styles.link}>
            {linkLabel}
          </Link>
        </View>
      </ScrollView>
    </View>
  );
}

/** Mensaje bajo los campos: en blanco si es informativo, en rojo si es un error. */
export function AuthMessage({ text, isError }: { text: string; isError: boolean }) {
  return <Text style={[styles.message, isError && styles.errorMessage]}>{text}</Text>;
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1, overflow: 'hidden' },
  container: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center', // centra el contenido verticalmente
    paddingHorizontal: 25,
    paddingVertical: 32
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
    marginBottom: 27,
    marginTop: 25,
    textAlign: 'center'
  },
  form: { maxWidth: 360, width: '100%' },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: minTouch // área táctil mínima para el enlace
  },
  footerText: { color: colors.text, fontSize: 16 },
  link: { color: colors.primaryLight, fontSize: 16, fontWeight: 'bold' },
  message: { color: colors.text, fontSize: 14, marginBottom: 14, textAlign: 'center' },
  errorMessage: { color: colors.error }
});
