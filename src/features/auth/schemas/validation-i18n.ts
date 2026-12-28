import type { TFunction } from 'i18next';

export function translateAuthValidationMessage(
  message: string | undefined,
  t: TFunction,
): string | undefined {
  if (!message) {
    return undefined;
  }

  switch (message) {
    case 'auth.validation.nameRequired':
    case 'auth.validation.nameMin':
    case 'auth.validation.nameMax':
    case 'auth.validation.emailRequired':
    case 'auth.validation.emailInvalid':
    case 'auth.validation.phoneRequired':
    case 'auth.validation.phoneInvalid':
    case 'auth.validation.passwordRequired':
    case 'auth.validation.passwordMin':
    case 'auth.validation.passwordMax':
    case 'auth.validation.confirmPasswordRequired':
    case 'auth.validation.passwordsMismatch':
    case 'auth.validation.otpRequired':
    case 'auth.validation.otpLength':
    case 'auth.validation.otpNumeric':
    case 'auth.errors.invalidCredentials':
    case 'auth.errors.emailNotFound':
    case 'auth.errors.accountDeactivated':
    case 'auth.errors.duplicateAccount':
    case 'auth.errors.noOtpRequest':
    case 'auth.errors.otpExpired':
    case 'auth.errors.invalidOtp':
    case 'auth.errors.verifyOtpFirst':
    case 'auth.errors.rateLimited':
    case 'auth.errors.generic':
    case 'errors.network':
    case 'errors.timeout':
    case 'errors.unauthorized':
    case 'errors.accountDeactivated':
    case 'errors.forbidden':
    case 'errors.notFound':
    case 'errors.conflict':
    case 'errors.validation':
    case 'errors.rateLimited':
    case 'errors.server':
    case 'errors.unknown':
      return t(message);
    default:
      return message;
  }
}
