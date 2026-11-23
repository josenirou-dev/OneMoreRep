import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useState } from 'react';
import { auth } from '../../firebaseConfig';
import AuthInput from '../components/auth-input';
import AuthScreen, { AuthMessage } from '../components/auth-screen';
import Button from '../components/button';

/** Pantalla de registro (ruta "/register"). Crea la cuenta en Firebase y guarda el nombre del usuario. */
export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    setMessage(null);
    if (!fullName.trim()) {
      setMessage({ text: 'Escribe tu nombre completo.', isError: true });
      return;
    }

    setIsLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        // El nombre se guarda aparte: Firebase crea la cuenta solo con correo y contraseña.
        await updateProfile(credential.user, { displayName: fullName.trim() });
        setMessage({ text: 'Cuenta creada correctamente.', isError: false });
      } catch (error) {
        setMessage({
          text: `La cuenta se creó, pero no se pudo guardar tu nombre: ${error instanceof Error ? error.message : String(error)}`,
          isError: true
        });
      }
    } catch (error) {
      setMessage({
        text: `Error al registrarse: ${error instanceof Error ? error.message : String(error)}`,
        isError: true
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthScreen
      title="Crear cuenta"
      footerText="¿Ya tienes cuenta? "
      linkLabel="Inicia sesión"
      href="/"
    >
      <AuthInput
        placeholder="Nombre completo"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
      />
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
      {message ? <AuthMessage text={message.text} isError={message.isError} /> : null}
      <Button
        label={isLoading ? 'Creando cuenta...' : 'Registrarse'}
        loading={isLoading}
        onPress={handleRegister}
      />
    </AuthScreen>
  );
}
