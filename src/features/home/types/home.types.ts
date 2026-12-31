export interface CouponDto {
  _id: string;
  name: string;
  expire: string;
  discount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CouponsListParams {
  limit?: number;
}
