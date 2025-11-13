export interface IMembershipResponse {
  membershipPlanId: number;
  membershipPlanName: string;
  price: number;
  discount: number;
  paypalProductId: string;
  paypalPlanId: string;
  isSubscribed: boolean;
  tax: number;
  keyFeatures: IMembershipFeatureResponse[] | null;
}

export interface IMembershipFeatureResponse {
  membershipPlanId: number;
  featureDesc: string;
  featureId: number;
}

export interface IPaymentInfo {
  amount: number;
  currency: string;
  method: string;
  date: Date;
}

export interface ISubscriptionInfoResponse {
  subscriptionId: string;
  status: string;
  membershipPlanName: string;
  price: number;
  discount: number;
  startDate: string;
  expirationDate: string;
  nextBillingDate?: string | null; // nullable
  paymentMethod: string;
  autoRenew: string;
  paymentList: ISubscriptionPaymentResponse[];
}

export interface ISubscriptionPaymentResponse {
  paymentId: string;
  paypalMembershipId: string;
  referenceNo: string;
  amount: number;
  currency: string;
  trDate: string; // Dates come as strings from API (ISO format)
  status: string;
  paymentSource: string;
}
