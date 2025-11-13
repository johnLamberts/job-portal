import {
  IOrderPaymentResponse,
  IOrderReponse,
} from "../clientModels/Orders/IOrder";

export interface IMyIncome {
  id: string;
  orderReferenceId: string;
  clientId: string;
  companyName: string;
  purchaseType: string;
  validity: number;
  jobAds: number;
  scout: number;
  banner: number;
  video: number;
  transactionDate: Date;
  expirationDate?: Date;
  status: string;
  amountIncTax: number;
  discountAvailed: number;
  amountPaid: number;
  discountSource: string;
  paymentMethod: string;
}

export interface IMyIncomeAdvanceSearch {
  purchaseItem: string[];
  feature: string[];
  validity: string[];
  status: string[];
  companyName: string;
  transactionDateFrom: string;
  transactionDateTo: string;
  ExpirationDateFrom: string;
  ExpirationDateTo: string;
  AmountPaidFrom: string[];
  DiscountSource: string[];
}

export interface IMyIncomeAdvanceSearchFilter {
  purchaseItem: string;
  feature: string;
  validity: string;
  status: string;
  companyName: string;
  transactionDateFrom: string;
  transactionDateTo: string;
  expirationDateFrom: string;
  expirationDateTo: string;
  amountPaidFrom: string;
  discountSource: string;
  dateFrom: string;
  dateTo: string;
}

export interface PaymnetMethod {
  PaymentSource: string;
}

export interface IOrderDetailsWithPaymentResponsePreview {
  orderId: string;
  orderDetails: IOrderReponse;
  orderPaymentId?: number;
  paymentDetails: IOrderPaymentResponse;
}
