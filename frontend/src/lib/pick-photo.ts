import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

// Mismo tope que valida el backend (caracteres del data URI).
export const MAX_PHOTO_LENGTH = 150000;

/** `null` = el usuario canceló; `{ error }` = mensaje para mostrar; `{ photo }` = data URI JPEG listo para guardar. */
export type PhotoResult = { photo: string } | { error: string } | null;

/**
 * Abre la cámara o la galería (funcionalidad nativa) y devuelve la foto achicada.
 * Pide el permiso justo antes; si se rechaza devuelve un mensaje y no lanza error.
 */
export async function pickPhoto(source: 'camera' | 'library'): Promise<PhotoResult> {
  try {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return {
        error:
          source === 'camera'
            ? 'Sin permiso de cámara no se puede tomar la foto. Puedes activarlo en los ajustes del teléfono.'
            : 'Sin permiso de galería no se puede elegir la foto. Puedes activarlo en los ajustes del teléfono.'
      };
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3]
    };
    const picked =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
    if (picked.canceled) return null;

    // Se achica a 480 px de ancho para que cada foto pese pocos KB al guardarla en Mongo.
    const image = await ImageManipulator.manipulate(picked.assets[0].uri)
      .resize({ width: 480, height: null })
      .renderAsync();
    const saved = await image.saveAsync({
      format: SaveFormat.JPEG,
      compress: 0.6,
      base64: true
    });
    const photo = `data:image/jpeg;base64,${saved.base64 ?? ''}`;
    if (!saved.base64 || photo.length > MAX_PHOTO_LENGTH) {
      return { error: 'La foto es muy pesada. Prueba con otra.' };
    }
    return { photo };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
