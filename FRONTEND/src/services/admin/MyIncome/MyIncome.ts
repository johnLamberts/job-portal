import { IMyIncome } from "@/models/adminModels/IMyIncome";
import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getMyIncome = async (queryParams: QueryParams) => {
  const { data } = await adminApi.post<PaginatedResponse<IMyIncome>>(
    "api/my-income/records",
    queryParams
  );

  return data;
};

export const getMySummaryIncome = async (
  dateFrom?: string,
  dateTo?: string
) => {
  const params = new URLSearchParams();
  if (dateFrom) params.append("dateFrom", dateFrom);
  if (dateTo) params.append("dateTo", dateTo);

  const response = await adminApi.get(
    `/api/my-income/summary?${params.toString()}`
  );
  return response.data;
};

export const getPaymentMethod = async () => {
  const { data } = await adminApi.get("/api/my-income/payment-methods");
  return data;
};

export const getDiscountSource = async () => {
  const { data } = await adminApi.get("/api/my-income/payment-discount");
  return data;
};

export const getPaidOrderDetailsById = async (
  orderId: string,
  clientId: string
): Promise<void> => {
  const response = await adminApi.get(
    `/api/orders/preview/${orderId}/${clientId}`
  );
  return response.data;
};
