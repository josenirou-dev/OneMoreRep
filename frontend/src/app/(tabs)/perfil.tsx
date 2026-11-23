import { signOut } from 'firebase/auth';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { auth } from '../../../firebaseConfig';
import Button from '../../components/button';
import { colors, fonts, radius } from '../../constants/theme';

/** Pantalla "Perfil": muestra los datos de la cuenta y permite cerrar sesión. */
export default function ProfileScreen() {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const user = auth.currentUser; // usuario con sesión iniciada en Firebase

  const handleSignOut = async () => {
    setErrorMessage('');
    setIsSigningOut(true);
    try {
      // Al cerrar sesión, src/app/_layout.tsx lo detecta y vuelve a la pantalla de Login.
      await signOut(auth);
    } catch (error) {
      setErrorMessage(
        `No se pudo cerrar la sesión: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Text style={styles.title}>Perfil</Text>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.displayName || 'Usuario'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <Button
        label={isSigningOut ? 'Cerrando sesión...' : 'Cerrar sesión'}
        loading={isSigningOut}
        onPress={handleSignOut}
        style={styles.signOut}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 72
  },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 38 },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginTop: 28,
    padding: 20
  },
  name: { color: colors.text, fontSize: 20, fontWeight: '700' },
  email: { color: colors.textSecondary, fontSize: 16, marginTop: 8 },
  error: { color: colors.error, fontSize: 14, marginTop: 16 },
  signOut: { marginTop: 24 }
});
