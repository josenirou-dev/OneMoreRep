import { BarlowCondensed_600SemiBold_Italic } from '@expo-google-fonts/barlow-condensed';
import { useFonts } from 'expo-font';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Stack, router, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { auth } from '../../firebaseConfig';
import { colors } from '../constants/theme';

/**
 * Layout raíz: envuelve TODA la app (Expo Router lo carga primero). Hace tres cosas:
 *  1. Carga la tipografía de títulos antes de mostrar nada.
 *  2. Escucha la sesión de Firebase.
 *  3. Protege las rutas: sin sesión solo se ven Login y Registro; con sesión se entra a las pestañas.
 * Las pantallas no navegan al iniciar o cerrar sesión: este archivo lo hace al cambiar `user`.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_600SemiBold_Italic });
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<Error | null>(null);
  const segments = useSegments();
  const inTabs = segments[0] === '(tabs)';
  const inAuthScreens = !inTabs && segments[0] !== 'register';

  useEffect(() => onAuthStateChanged(
    auth,
    (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    },
    (error) => {
      setAuthError(error);
      setAuthReady(true);
    }
  ), []);

  useEffect(() => {
    if (!authReady || authError) {
      return;
    }

    if (!user && inTabs) {
      router.replace('/');
    } else if (user && inAuthScreens) {
      router.replace('/(tabs)/rutinas');
    }
  }, [authError, authReady, inAuthScreens, inTabs, user]);

  if (fontError) {
    throw fontError;
  }

  if (!fontsLoaded || !authReady) {
    return null;
  }

  if (authError) {
    return (
      <View style={styles.errorScreen}>
        <Text style={styles.errorText}>
          No se pudo comprobar tu sesión: {authError.message}
        </Text>
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  errorScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: 24
  },
  errorText: {
    color: colors.error,
    fontSize: 16,
    textAlign: 'center'
  }
});
