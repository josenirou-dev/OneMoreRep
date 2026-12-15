import { Alert, Platform, type AlertButton } from 'react-native';

/** Alert.alert no hace nada en web: ahí se usan los diálogos del navegador. */
export function showAlert(title: string, message: string, buttons: AlertButton[]) {
  if (Platform.OS !== 'web') return Alert.alert(title, message, buttons);
  const text = `${title}\n\n${message}`;
  const action = buttons.find((button) => button.style !== 'cancel');
  if (buttons.length === 1) window.alert(text);
  else if (!window.confirm(text)) return;
  action?.onPress?.();
}
