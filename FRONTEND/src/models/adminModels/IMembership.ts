import { IPaginatedQueryParams } from "../clientModels/queryModel/IPaginatedQueryModel";

export interface IMembershipRequest {
  MembershipPlanId: number;
  MembershipPlanName: string;
  Price: number;
  Tax: number;
  Discount: number;
  KeyFeatures: IMembershipFeatureRequest[];
}

export interface IMembershipFeatureRequest {
  membershipPlanId: number;
  featureId: number | null;
  featureDesc: string;
}

export interface IMembershipResponse {
  membershipPlanId: number;
  membershipPlanName: string;
  price: number;
  tax: number;
  discount: number;
  paypalProductId: string;
  keyFeatures: IMembershipFeatureResponse[] | null;
}

export interface IMembershipFeatureResponse {
  membershipPlanId: number;
  featureDesc?: string;
  featureId: number;
}

export interface IUpdateMembershipRequest {
  membershipPlanId: number;
  price: number;
  discount: number;
  tax: number;
  sellingPoints: IMembershipFeatureRequest[];
}

export interface IAddManualMembershipRequest {
  targetClient: string;
  membershipType: string;
  discount: number;
  price: number;
  tax: number;
  startDate: string;
  endDate: string;
}

export interface IPremiumSubscriberQueryParams extends IPaginatedQueryParams {
  companyName?: string;
}

export interface IPremiumSubscriberResponse {
  startDate: Date;
  companyName: string;
  membershipPlanName: string;
  status: string;
  validity: string;
  amount: number;
  subscriptionSource: string;
  nextBillingCycle: Date;
  billingArrangement: string;
  subscriptionId: string;
}

export interface IPremiumMembersSummary {
  gold: number;
  silver: number;
  bronze: number;
  activeMember: number;
  // total: number;
}

export interface IPremiumMemebersQueryParams {
  companyName?: string;
  membership?: string;
  startDateFrom?: Date | string | undefined;
  startDateTo?: Date | string | undefined;
  nextBillingCycleFrom?: Date | string | undefined;
  nextBillingCycleTo?: Date | string | undefined;
  badgeStatus?: Date | string | undefined;
  paymentSource?: string;
  billingArrangement?: string;
}
