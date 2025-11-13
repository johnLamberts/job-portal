import {
  IDashboardResponse,
  ProfileVisitResponse,
} from "@/models/clientModels/IDashboardResponse";
import { clientApi } from "../axiosInstance";
import { IAccountVerificationStatus } from "@/models/clientModels/Dashboard/IAccountVerificationStatus";

export class DashboardService {
  getDashboardData = async () => {
    const response = await clientApi.get<IDashboardResponse>("/api/dashboard");
    return response.data;
  };

  getVerificationStatus = async () => {
    const response = await clientApi.get<IAccountVerificationStatus>(
      "/api/profile/verification-status"
    );
    return response.data;
  };

  getProfileVisits = async <MonthlyVisitsData>(): Promise<
    ProfileVisitResponse<MonthlyVisitsData>
  > => {
    const response = await clientApi.get<
      ProfileVisitResponse<MonthlyVisitsData>
    >("api/dashboard/profile-visits");
    return response.data;
  };
}

export const _dashboardService = new DashboardService();
