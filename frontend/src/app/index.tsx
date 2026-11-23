import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { auth } from '../../firebaseConfig';
import AuthInput from '../components/auth-input';
import AuthScreen, { AuthMessage } from '../components/auth-screen';
import Button from '../components/button';
import { colors, minTouch } from '../constants/theme';

/**
 * Pantalla de inicio de sesión (ruta "/").
 * Al iniciar sesión no navegamos desde aquí: src/app/_layout.tsx detecta el cambio de sesión
 * de Firebase y redirige solo a las pestañas.
 */
export default function LoginScreen() {
  // Estado controlado: cada campo vive en un useState y el TextInput muestra siempre ese valor.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setMessage(null);
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setMessage({
        text: `Error al entrar: ${error instanceof Error ? error.message : String(error)}`,
        isError: true
      });
    } finally {
      setIsLoading(false); // se ejecuta siempre, haya error o no
    }
  };

  const handlePasswordReset = async () => {
    setMessage(null);
    if (!email.trim()) {
      setMessage({ text: 'Escribe tu correo para enviarte el enlace de recuperación.', isError: true });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage({ text: 'Te enviamos un enlace para restablecer tu contraseña.', isError: false });
    } catch (error) {
      setMessage({
        text: `Error al recuperar la contraseña: ${error instanceof Error ? error.message : String(error)}`,
        isError: true
      });
    }
  };

  return (
    <AuthScreen
      title="Bienvenido de vuelta"
      footerText="¿No tienes cuenta? "
      linkLabel="Regístrate"
      href="/register"
    >
      <AuthInput
        placeholder="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <AuthInput
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Pressable accessibilityRole="button" onPress={handlePasswordReset} style={styles.forgotPassword}>
        <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
      </Pressable>
      {message ? <AuthMessage text={message.text} isError={message.isError} /> : null}
      <Button
        label={isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
        loading={isLoading}
        onPress={handleLogin}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  forgotPassword: {
    alignSelf: 'flex-end',
    justifyContent: 'center',
    marginBottom: 12,
    minHeight: minTouch
  },
  forgotPasswordText: { color: colors.primaryLight, fontSize: 14 }
});
