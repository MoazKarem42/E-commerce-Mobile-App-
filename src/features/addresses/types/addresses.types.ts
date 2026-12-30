export interface AddressDto {
  _id: string;
  alias: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface CreateAddressPayload {
  alias: string;
  details: string;
  phone: string;
  city: string;
  postalCode: string;
}

export type UpdateAddressPayload = Partial<CreateAddressPayload>;

export interface UpdateAddressVariables {
  addressId: string;
  payload: UpdateAddressPayload;
}

export interface MappedAddressesError {
  message: string;
  isDuplicateAlias: boolean;
  isNotFound: boolean;
  fieldErrors: Record<string, string>;
}
