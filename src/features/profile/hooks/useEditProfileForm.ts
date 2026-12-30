import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import { useCurrentUserQuery } from '@/features/auth';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { imagePickerService, type PickedImageAsset } from '@/services/media/image-picker.service';

import { DEFAULT_AVATAR_FILENAME, DEFAULT_AVATAR_MIME_TYPE } from '../constants';
import { type EditProfileFormValues, editProfileSchema } from '../schemas';
import { mapProfileApiError } from '../services';
import type { PickedAvatarAsset } from '../types';
import { useUpdateProfileMutation } from './useProfileMutations';

const EDIT_PROFILE_FIELDS = new Set<keyof EditProfileFormValues>(['name', 'phone']);

function toPickedAvatarAsset(asset: PickedImageAsset): PickedAvatarAsset {
  return {
    uri: asset.uri,
    name: asset.fileName?.trim() || DEFAULT_AVATAR_FILENAME,
    type: asset.mimeType?.trim() || DEFAULT_AVATAR_MIME_TYPE,
  };
}

export interface UseEditProfileFormResult {
  control: Control<EditProfileFormValues>;
  userEmail: string;
  avatarUri: string | null;
  userName: string;
  hasSelectedAvatar: boolean;
  isLoadingUser: boolean;
  isLoadError: boolean;
  loadError: unknown;
  isPending: boolean;
  isPhotoSheetVisible: boolean;
  serverError: string | null;
  refs: {
    phoneRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearServerError: () => void;
    handleBack: () => void;
    handleRetryLoad: () => void;
    handleOpenPhotoSheet: () => void;
    handleClosePhotoSheet: () => void;
    handlePickFromLibrary: () => void;
    handleCaptureFromCamera: () => void;
    handleRemoveSelectedPhoto: () => void;
    submitForm: () => void;
  };
}

export function useEditProfileForm(): UseEditProfileFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const currentUserQuery = useCurrentUserQuery();
  const updateProfileMutation = useUpdateProfileMutation();

  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<PickedAvatarAsset | null>(null);
  const [isPhotoSheetVisible, setIsPhotoSheetVisible] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const user = currentUserQuery.data;

  const { control, handleSubmit, reset, setError } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name ?? '',
        phone: user.phone ?? '',
      });
    }
  }, [reset, user]);

  const clearServerError = useCallback(() => {
    if (serverError) {
      setServerError(null);
    }
  }, [serverError]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const handleRetryLoad = useCallback(() => {
    void currentUserQuery.refetch();
  }, [currentUserQuery]);

  const handleOpenPhotoSheet = useCallback(() => {
    setIsPhotoSheetVisible(true);
  }, []);

  const handleClosePhotoSheet = useCallback(() => {
    setIsPhotoSheetVisible(false);
  }, []);

  const applyPickResult = useCallback(
    (result: Awaited<ReturnType<typeof imagePickerService.pickFromLibrary>>) => {
      if (result.status === 'permission_denied') {
        notify(t('profile.edit.permissionDenied'), { tone: 'error' });
        return;
      }
      if (result.status === 'success') {
        setSelectedAvatar(toPickedAvatarAsset(result.asset));
        clearServerError();
      }
    },
    [clearServerError, notify, t],
  );

  const handlePickFromLibrary = useCallback(() => {
    setIsPhotoSheetVisible(false);
    void (async () => {
      try {
        const result = await imagePickerService.pickFromLibrary();
        applyPickResult(result);
      } catch {
        notify(t('errors.unknown'), { tone: 'error' });
      }
    })();
  }, [applyPickResult, notify, t]);

  const handleCaptureFromCamera = useCallback(() => {
    setIsPhotoSheetVisible(false);
    void (async () => {
      try {
        const result = await imagePickerService.captureFromCamera();
        applyPickResult(result);
      } catch {
        notify(t('errors.unknown'), { tone: 'error' });
      }
    })();
  }, [applyPickResult, notify, t]);

  const handleRemoveSelectedPhoto = useCallback(() => {
    setSelectedAvatar(null);
    setIsPhotoSheetVisible(false);
  }, []);

  const onSubmit = useCallback(
    async (values: EditProfileFormValues) => {
      if (!user?.email) {
        return;
      }

      setServerError(null);
      try {
        await updateProfileMutation.mutateAsync({
          name: values.name.trim(),
          email: user.email,
          phone: values.phone.trim(),
          avatar: selectedAvatar,
        });
        notify(t('profile.edit.updateSuccess'), { tone: 'success' });
        handleBack();
      } catch (error) {
        const mapped = mapProfileApiError(error, t, 'updateProfile');
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (EDIT_PROFILE_FIELDS.has(field as keyof EditProfileFormValues)) {
            setError(field as keyof EditProfileFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError || mapped.isConflict || mapped.isPayloadTooLarge) {
          setServerError(mapped.message);
        }
      }
    },
    [handleBack, notify, selectedAvatar, setError, t, updateProfileMutation, user],
  );

  const submitForm = useCallback(() => {
    void handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  return {
    control,
    userEmail: user?.email ?? '',
    avatarUri: selectedAvatar?.uri ?? user?.profileImg ?? null,
    userName: user?.name ?? '',
    hasSelectedAvatar: Boolean(selectedAvatar),
    isLoadingUser: currentUserQuery.isPending && !user,
    isLoadError: currentUserQuery.isError && !user,
    loadError: currentUserQuery.error,
    isPending: updateProfileMutation.isPending,
    isPhotoSheetVisible,
    serverError,
    refs: {
      phoneRef,
    },
    handlers: {
      clearServerError,
      handleBack,
      handleRetryLoad,
      handleOpenPhotoSheet,
      handleClosePhotoSheet,
      handlePickFromLibrary,
      handleCaptureFromCamera,
      handleRemoveSelectedPhoto,
      submitForm,
    },
  };
}
