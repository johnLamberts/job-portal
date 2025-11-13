import {
  IDashboardOverviewRequest,
  IDashboardRquest,
} from "@/models/adminModels/IDashboard";
import { adminApi } from "@/services/axiosInstance";

export const getDashboardData = async () => {
  const response = await adminApi.get<IDashboardRquest>(
    "/api/dashboard/get_DasboardData"
  );
  return response.data;
};

export const getDashboardOverview = async (): Promise<
  IDashboardOverviewRequest[]
> => {
  const response = await adminApi.get<
    IDashboardOverviewRequest | IDashboardOverviewRequest[]
  >("/api/dashboard/get_Dasboardoverview");
  return Array.isArray(response.data) ? response.data : [response.data];
};
