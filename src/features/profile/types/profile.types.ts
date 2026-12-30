export interface PickedAvatarAsset {
  uri: string;
  name: string;
  type: string;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone: string;
  avatar?: PickedAvatarAsset | null;
}

export interface ChangePasswordPayload {
  password: string;
  newPassword: string;
}

export type ProfileErrorContext = 'updateProfile' | 'changePassword' | 'deactivateAccount';
