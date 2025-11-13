import {
  IMembershipResponse,
  IPaymentInfo,
  ISubscriptionInfoResponse,
} from "@/models/clientModels/PremiumMembership/IPremiumMembership";
import { clientApi } from "../axiosInstance";
import { adminApi } from "@/services/axiosInstance";

export class PremiumMembershipService {
  getMembershipPlan = async () => {
    const response = await adminApi.get<IMembershipResponse[]>(
      "/api/membership-plan"
    );
    return response.data;
  };

  async getSubscriptionInfo(subscriptionId: string): Promise<IPaymentInfo> {
    const response = await adminApi.get(
      `/api/membership-plan/subscription-info/${subscriptionId}`
    );
    const data = response.data;

    return {
      amount: data.amount,
      currency: data.currency,
      method: data.method,
      date: new Date(data.date),
    };
  }

  getSubscriptionDetails = async (subscriptionId: string) => {
    const response = await adminApi.get<ISubscriptionInfoResponse>(
      `api/membership-plan/subscription/${subscriptionId}`
    );
    return response.data;
  };
  //Added by jason
  getPayPalSubscriptionStatus = async (subscriptionId: string | null) => {
    const response = await adminApi.get(
      `api/membership-plan/subscription/paypal-status/${subscriptionId}`
    );
    return response.data;
  };
  getSubscriptionList = async () => {
    const response = await adminApi.get<ISubscriptionInfoResponse>(
      `api/membership-plan/subscription-list`
    );
    return response.data;
  };
  getSubscriptionActive = async () => {
    const response = await adminApi.get<ISubscriptionInfoResponse[]>(
      `api/membership-plan/subscription-list-active`
    );
    return response.data;
  };
  cancelManualSubscription = async (subscriptionId: string | null) => {
    const response = await adminApi.post(
      `/api/membership-plan/cancel-subscription/${subscriptionId}`
    );
    return response.data;
  };
  cancelMembershipAndPayPalSubscription = async (
    subscriptionId: string | null
  ) => {
    const response = await adminApi.post(
      `/api/membership-plan/cancel-membership-paypal-subscription/${subscriptionId}`
    );
    return response.data;
  };
  cancelAutoRenew = async (subscriptionId: string | null) => {
    const response = await adminApi.post(
      `/api/membership-plan/cancel-auto-renew/${subscriptionId}`
    );
    return response.data;
  };
  cancelPayPalSubscription = async (subscriptionId: string | null) => {
    const response = await adminApi.post(
      `/api/membership-plan/change-plan/${subscriptionId}`
    );
    return response.data;
  };
  updateSubscription = async (planId: string | null) => {
    const response = await adminApi.post(
      `/api/membership-plan/update-subscription/${planId}`
    );
    return response.data;
  };
}

export const _clientMembershipPlan = new PremiumMembershipService();
