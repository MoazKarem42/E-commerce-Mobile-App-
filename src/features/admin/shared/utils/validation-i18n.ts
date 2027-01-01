import type { TFunction } from 'i18next';

export function translateAdminValidationMessage(
  message: string | undefined,
  t: TFunction,
): string | undefined {
  if (!message) {
    return undefined;
  }

  switch (message) {
    case 'admin.validation.titleRequired':
    case 'admin.validation.titleMin':
    case 'admin.validation.titleMax':
    case 'admin.validation.nameRequired':
    case 'admin.validation.nameMin':
    case 'admin.validation.nameMax':
    case 'admin.validation.priceRequired':
    case 'admin.validation.priceMin':
    case 'admin.validation.discountMin':
    case 'admin.validation.discountLessThanPrice':
    case 'admin.validation.quantityRequired':
    case 'admin.validation.quantityMin':
    case 'admin.validation.categoryRequired':
    case 'admin.validation.subCategoryRequired':
    case 'admin.validation.brandRequired':
    case 'admin.validation.maxImages':
    case 'admin.validation.couponCodeRequired':
    case 'admin.validation.couponCodeMin':
    case 'admin.validation.couponCodeMax':
    case 'admin.validation.couponDiscountRequired':
    case 'admin.validation.couponDiscountRange':
    case 'admin.validation.couponExpireRequired':
    case 'admin.validation.couponExpireInvalid':
    case 'admin.validation.couponExpireFuture':
    case 'admin.validation.customerNameRequired':
    case 'admin.validation.customerNameMin':
    case 'admin.validation.customerNameMax':
    case 'admin.validation.customerEmailInvalid':
    case 'admin.validation.customerPhoneInvalid':
      return t(message);
    default:
      return message;
  }
}
