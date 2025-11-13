export interface IOrderReponse {
  orderId: string;
  orderPaymentId: number;
  orderReferenceId: string;
  type: string;
  amount?: number;
  basePrice?: number;
  qty: number;
  vatAmount?: number;
  vatRate?: number;
  membershipDiscRate?: number;
  membershipDiscountAmount?: number;
  voucherDiscountType?: string;
  voucherDiscountAmount?: number;
  voucherCouponAmount: number;
  currency: string;
  monthValidity: number;
  jobAdCredits: number;
  scoutEmailCredits: number;
  bannerAdCredits: number;
  videoAdCredits: number;
  status: string;
  cartId?: string;
  startDate: string;
  endDate: string;
  createDate: string;
}

export interface IOrderDetailsWithPaymentResponse {
  id: string;
  orderId: string;
  orderDetails: IOrderReponse;
  orderPaymentId?: number;
  paymentDetails: IOrderPaymentResponse;
}

export interface IOrderPaymentResponse {
  id: number;
  orderReferenceId: string;
  paymentSource: string;
  paymentReferenceId: string;
  amount: number;
  currency: string;
  transactionDate: string;
  status: string;
}
