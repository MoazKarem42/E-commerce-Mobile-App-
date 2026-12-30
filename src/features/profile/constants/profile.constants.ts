export const PROFILE_ENDPOINTS = {
  ME: '/users/me',
  UPDATE_INFO: '/users/update_info',
  CHANGE_PASSWORD: '/users/change_password',
  DELETE_ACCOUNT: '/users/delete_account',
} as const;

export const PROFILE_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 20,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 20,
} as const;

export const PROFILE_UPLOAD_TIMEOUT_MS = 30_000;
export const PROFILE_PHONE_REGEX = /^01[0125][0-9]{8}$/;
export const DEFAULT_AVATAR_FILENAME = 'avatar.jpg';
export const DEFAULT_AVATAR_MIME_TYPE = 'image/jpeg';
