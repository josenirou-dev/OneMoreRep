import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { auth } from '../../firebaseConfig';
import { colors, fonts } from '../constants/theme';

/** Saludo según la hora del día. */
function timeGreeting(hour: number) {
  if (hour < 12) return 'BUENOS DÍAS';
  if (hour < 20) return 'BUENAS TARDES';
  return 'BUENAS NOCHES';
}

/**
 * Encabezado cercano de las pantallas: avatar con la inicial, saludo por la hora y una frase corta.
 * El nombre sale de la cuenta de Firebase (o de la parte inicial del correo si no tiene nombre).
 */
export default function Greeting({ subtitle }: { subtitle: string }) {
  const [hello] = useState(() => timeGreeting(new Date().getHours())); // se calcula una vez al abrir la pantalla
  const user = auth.currentUser;
  const name = user?.displayName?.trim().split(' ')[0] || user?.email?.split('@')[0] || 'atleta';

  return (
    <View style={styles.row}>
      <View accessible={false} style={styles.avatar}>
        <Text style={styles.initial}>{name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.texts}>
        <Text style={styles.hello}>{hello}</Text>
        <Text style={styles.name}>Hola, {name}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row' },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginRight: 14,
    width: 56
  },
  initial: { color: colors.onPrimary, fontFamily: fonts.display, fontSize: 30 },
  texts: { flex: 1 },
  hello: { color: colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 2 },
  name: { color: colors.text, fontFamily: fonts.display, fontSize: 30 },
  subtitle: { color: colors.textSecondary, fontSize: 14, marginTop: 2 }
});
