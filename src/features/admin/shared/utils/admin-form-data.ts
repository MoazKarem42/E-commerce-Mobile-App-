import { Platform } from 'react-native';

export const ADMIN_UPLOAD_TIMEOUT_MS = 30_000;

export const DEFAULT_ADMIN_IMAGE_MIME_TYPE = 'image/jpeg';

export interface PickedAdminImage {
  uri: string;
  name: string;
  type: string;
}

export async function appendImageToFormData(
  formData: FormData,
  fieldName: string,
  file: PickedAdminImage,
): Promise<void> {
  if (Platform.OS === 'web') {
    const response = await fetch(file.uri);
    const blob = await response.blob();
    formData.append(fieldName, blob, file.name);
    return;
  }

  formData.append(fieldName, {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);
}

export function appendStringArrayToFormData(
  formData: FormData,
  fieldName: string,
  values: readonly string[],
): void {
  for (const value of values) {
    formData.append(`${fieldName}[]`, value);
  }
}

export function getSingleParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (Array.isArray(value)) {
    const first = value[0];
    if (typeof first === 'string') {
      const trimmed = first.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    }
  }
  return undefined;
}
