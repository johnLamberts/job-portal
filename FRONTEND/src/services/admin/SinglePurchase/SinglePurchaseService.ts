import {
  ISinglePurchase,
  ISinglePurchaseHistoryResponse,
  ISinglePurchaseResponse,
} from "@/models/adminModels/ISinglePurchase";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { IScoutHistoryQueryParams } from "@/models/clientModels/queryModel/IScoutHistoryQueryModel";
import { adminApi } from "@/services/axiosInstance";

export class SinglePurchaseService {
  postSinglePurchase = async (data: ISinglePurchase) => {
    try {
      const response = await adminApi.post("/api/single-purchase/create", data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  getSinglePurchase = async (packageType: string) => {
    const response = await adminApi.get<ISinglePurchaseResponse[]>(
      "/api/single-purchase",
      {
        params: { packageType },
      }
    );
    return response.data;
  };

  updateSinglePurchase = async (data: ISinglePurchase) => {
    try {
      const response = await adminApi.put("/api/single-purchase/update", data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  getSinglePurchaseHistory = async (queryParams: IScoutHistoryQueryParams) => {
    console.log(queryParams);
    const response = await adminApi.get<
      IPaginatedResponse<ISinglePurchaseHistoryResponse>
    >("/api/single-purchase/get-history-list", {
      params: queryParams,
    });
    return response.data;
  };

  getsinglePurchaseHistoryForExcel = async () => {
    const response = await adminApi.get<ISinglePurchaseHistoryResponse[]>(
      "api/single-purchase/get-history-all"
    );
    return response.data;
  };

  deleteSinglePurchase = async (id: number | null) => {
    const response = await adminApi.delete<ISinglePurchaseResponse>(
      `/api/single-purchase/${id}`
    );
    return response.data;
  };
}

export const _adminSinglePurchase = new SinglePurchaseService();
