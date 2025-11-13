export interface IAddToCart {
  SinglePurchaseId: number;
  Quantity: number;
}

export interface ICartList {
  cartId: string;
  featureCredit: number;
  featureType: string;
  validity: number;
  unitPrice: number;
  vat: number;
  quanity: number;
}

export interface InvoiceOrder {
  cartIds: string[];
  voucherId: number;
  voucherCode: string;
  voucherDiscount: number;
  membershipDisc: number;
  promoId: number;
}
export interface PackageCheckoutInvoice {
  packageMasterId?: number | null;
  activationDate?: string | null;
  voucherId: number;
  voucherCode: string;
  voucherDiscount: number;
  membershipDiscountAmount: number;
  membershipDiscount: number;
  vatAmount: number;
  vatRate: number;
  grandTotal: number;
}

export interface IOrderSpecialCampaignRequest {
  specialCampaignId: number;
  activationDate: string;
  membershipDiscount: number;
  membershipDiscountRate: number;
  vatAmount: number;
  vatRate: number;
  grantTotal: number;
}

export interface PaypalOrder {
  cartIds: string[];
  voucherId: number;
  voucherCode: string;
  voucherDiscount: number;
  membershipDisc: number;
  promoId: number;
}

export interface InvoiceInfo {
  orderId: string;
  createDate: Date;
  paymentMethod: string;
  amount: number;
}

export interface PaypalInfo {
  orderId: string;
  createDate: Date;
  paymentMethod: string;
  amount: number;
}

export interface SelectedVoucher {
  promoCodeId: number;
  code: string;
  discountType: string;
  promoAmount: number;
}

export interface Coupon {
  promoCodeId: number;
  code: string;
  description: string;
  discountType: string;
  promoAmount: number;
  promoStock: string;
  purchaseLimit?: number | null; // Optional: only if applicable
  endDate: string;
}
