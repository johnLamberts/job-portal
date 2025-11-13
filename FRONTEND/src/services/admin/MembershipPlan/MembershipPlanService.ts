import { adminApi } from "@/services/axiosInstance";
import {
  IAddManualMembershipRequest,
  IMembershipRequest,
  IMembershipResponse,
  IPremiumMembersSummary,
  IPremiumSubscriberResponse,
  IUpdateMembershipRequest,
} from "@/models/adminModels/IMembership";
import {
  IWebhookQueryParams,
  IWebhookResponse,
} from "@/models/adminModels/Iwebooks";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";

export class MembershipPlanService {
  postMembershipPlan = async (data: IMembershipRequest) => {
    try {
      const response = await adminApi.post("/api/membership-plan/create", data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error.response;
    }
  };
  getMembershipPlan = async () => {
    const response = await adminApi.get<IMembershipResponse[]>(
      "/api/membership-plan"
    );
    return response.data;
  };
  updateMembershipPlan = async (data: IUpdateMembershipRequest) => {
    try {
      const response = await adminApi.put("/api/membership-plan/update", data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  getWebhooks = async (queryParams: IWebhookQueryParams) => {
    try {
      const response = await adminApi.get<IPaginatedResponse<IWebhookResponse>>(
        "/api/membership-plan/webhook",
        {
          params: queryParams,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Fetch failed:", error);
      throw error;
    }
  };
  postManualAddMembershipPlan = async (data: IAddManualMembershipRequest) => {
    console.log(data, "Heyyyy this is you membership data");
    try {
      const response = await adminApi.post(
        "/api/membership-plan/manual-add",
        data
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error.response;
    }
  };
  //Old
  // getPremiumMembershipPlan = async (
  //   queryParams: IPremiumSubscriberQueryParams
  // ) => {
  //   const response = await adminApi.get<
  //     IPaginatedResponse<IPremiumSubscriberResponse>
  //   >("/api/membership-plan/premium-subscriber", {
  //     params: queryParams,
  //   });
  //   console.log("premium subscriber data", response.data);
  //   return response.data;
  // };

  //New 20250829
  getPremiumMembershipPlan = async (queryParams: QueryParams) => {
    console.log("PremiumMemberShip-----", queryParams);
    try {
      console.log("PremiumMemberShip", queryParams);
      const response = await adminApi.post<
        IPaginatedResponse<IPremiumSubscriberResponse>
      >("/api/membership-plan/premium-subscriber", queryParams);
      console.log("Get Premium Members", response.data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  getPremiumMembersCount = async () => {
    const response = await adminApi.get<IPremiumMembersSummary>(
      "api/membership-plan/count"
    );
    console.log("PremiumMembersCountData", response.data);
    return response.data.data;
  };
}

export const _adminMembershipPlan = new MembershipPlanService();
