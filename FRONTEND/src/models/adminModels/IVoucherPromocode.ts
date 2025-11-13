export interface IVoucherPromoCode {
  promoID: number;
  promoType: string;
  code: string;
  description: string;
  discountType: string;
  promoAmount: number;
  totalAmount: number;
  packageValidityInMonths: string;
  promoStock: string;
  purchaseLimit: number;
  startDate: string;
  endDate: string;
  termsConditions: string;
  isActive: string;
}

export interface ICreateVoucherPromoCode {
  PromoType: string;
  Code: string;
  Description: string;
  DiscountType: string;
  PromoAmount: number;
  TotalAmount: number;
  packageValidityInMonths: string;
  promoStock: string;
  purchaseLimit: number;
  StartDate: string;
  StartTime: string;
  EndDate: string;
  EndTime: string;
  clientEmail: [];
  TermsConditions: string;
  IsActive: string;
}

export interface IUpdateVoucherPromoCode {
  PromoID: number;
  PromoType: string;
  Code: string;
  Description: string;
  DiscountType: string;
  PromoAmount: number;
  TotalAmount: number;
  packageValidityInMonths: string;
  promoStock: string;
  purchaseLimit: number;
  StartDate: string;
  StartTime: string;
  EndDate: string;
  EndTime: string;
  clientEmail: [];
  TermsConditions: string;
  IsActive: string;
}

export interface IActivation {
  PromoID: number;
  IsActive: string;
}
