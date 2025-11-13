import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";

import {
  IActivateCredit,
  ICredit,
} from "@/models/clientModels/Credits/ICredit";
import {
  ICreditConsumedSummary,
  ICreditHistoryFilters,
  ICreditHistoryResponse,
} from "@/models/clientModels/Credits/ICreditHistory";
import { ICreditHistoryQueryModel } from "@/models/clientModels/Credits/ICreditHistoryQueryModel";
import { IPaginatedQueryParams } from "@/models/clientModels/queryModel/IPaginatedQueryModel";
import { clientApi } from "@/services/axiosInstance";

export class CreditService {
  getCredits = async (query: IPaginatedQueryParams) => {
    const response = await clientApi.get<PaginatedResponse<ICredit>>(
      "/api/credits",
      { params: query }
    );

    return response.data;
  };

  getActiveCredits = async () => {
    const response = await clientApi.get<ICredit[]>("/api/credits/active", {});

    return response.data;
  };

  getCreditsConsumedHistory = async (query: ICreditHistoryQueryModel) => {
    const response = await clientApi.get<
      PaginatedResponse<ICreditHistoryResponse>
    >("/api/credits/history", { params: query });

    return response.data;
  };

  getCreditsConsumedSummary = async () => {
    const response = await clientApi.get<ICreditConsumedSummary>(
      "/api/credits/history/summary"
    );

    return response.data;
  };

  getCreditsConsumedHistoryFilters = async () => {
    const response = await clientApi.get<ICreditHistoryFilters>(
      "/api/credits/history/filters"
    );

    return response.data;
  };

  activateCredit = async (data: IActivateCredit) => {
    try {
      const response = await clientApi.post("/api/credits/activate", data);
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
}

export const _creditService = new CreditService();
