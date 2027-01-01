import * as ImagePicker from 'expo-image-picker';

export interface PickedImageAsset {
  uri: string;
  fileName: string | null;
  mimeType: string | null;
  width: number;
  height: number;
  fileSize: number | null;
}

export interface PickImageOptions {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
}

export type ImagePickResult =
  | { status: 'success'; asset: PickedImageAsset }
  | { status: 'cancelled' }
  | { status: 'permission_denied' };

export type MultipleImagePickResult =
  | { status: 'success'; assets: PickedImageAsset[] }
  | { status: 'cancelled' }
  | { status: 'permission_denied' };

const DEFAULT_QUALITY = 0.8;
const DEFAULT_ASPECT: [number, number] = [1, 1];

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

export const imagePickerService = {
  async pickFromLibrary(options?: PickImageOptions): Promise<ImagePickResult> {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission_denied' };
    }

    const allowsEditing = options?.allowsEditing ?? true;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing,
      aspect: allowsEditing ? (options?.aspect ?? DEFAULT_ASPECT) : undefined,
      quality: options?.quality ?? DEFAULT_QUALITY,
    });

    const firstAsset = result.assets?.[0];
    if (result.canceled || !firstAsset) {
      return { status: 'cancelled' };
    }

    return { status: 'success', asset: mapAsset(firstAsset) };
  },

  async pickMultipleImagesFromLibrary(selectionLimit: number): Promise<MultipleImagePickResult> {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission_denied' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit,
      quality: DEFAULT_QUALITY,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { status: 'cancelled' };
    }

    return { status: 'success', assets: result.assets.map(mapAsset) };
  },

  async captureFromCamera(options?: PickImageOptions): Promise<ImagePickResult> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { status: 'permission_denied' };
    }

    const allowsEditing = options?.allowsEditing ?? true;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing,
      aspect: allowsEditing ? (options?.aspect ?? DEFAULT_ASPECT) : undefined,
      quality: options?.quality ?? DEFAULT_QUALITY,
    });

    const firstAsset = result.assets?.[0];
    if (result.canceled || !firstAsset) {
      return { status: 'cancelled' };
    }

    return { status: 'success', asset: mapAsset(firstAsset) };
  },
};
