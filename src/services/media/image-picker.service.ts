import * as ImagePicker from 'expo-image-picker';

export interface PickedImageAsset {
  uri: string;
  fileName: string | null;
  mimeType: string | null;
  width: number;
  height: number;
  fileSize: number | null;
}

export type ImagePickResult =
  | { status: 'success'; asset: PickedImageAsset }
  | { status: 'cancelled' }
  | { status: 'permission_denied' };

function mapAsset(asset: ImagePicker.ImagePickerAsset): PickedImageAsset {
  return {
    uri: asset.uri,
    fileName: asset.fileName ?? null,
    mimeType: asset.mimeType ?? null,
    width: asset.width,
    height: asset.height,
    fileSize: asset.fileSize ?? null,
  };
}

/**
 * Reusable image selection service for profile avatars and future media uploads.
 */
export const imagePickerService = {
  async pickFromLibrary(): Promise<ImagePickResult> {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission_denied' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    const firstAsset = result.assets?.[0];
    if (result.canceled || !firstAsset) {
      return { status: 'cancelled' };
    }

    return { status: 'success', asset: mapAsset(firstAsset) };
  },

  async captureFromCamera(): Promise<ImagePickResult> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission_denied' };
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    const firstAsset = result.assets?.[0];
    if (result.canceled || !firstAsset) {
      return { status: 'cancelled' };
    }

    return { status: 'success', asset: mapAsset(firstAsset) };
  },
};
