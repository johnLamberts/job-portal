import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { IChangeSubAccountPasswordRequest } from "@/models/clientModels/SubAccount/IChangeSubAccountPasswordRequest";
import { ICreateSubAccountRequest } from "@/models/clientModels/SubAccount/ICreateSubAccountRequest";
import { IDeleteSubAccountRequest } from "@/models/clientModels/SubAccount/IDeleteSubAccountRequest";
import { ISubAccountAuthorizedPagesResponse } from "@/models/clientModels/SubAccount/ISubAccountAuthorizedPagesResponse";
import { ISubAccountQueryParams } from "@/models/clientModels/SubAccount/ISubAccountQueryModel";
import { ISubAccountResponse } from "@/models/clientModels/SubAccount/ISubAccountResponse";
import { IUpdateSubAccountAccessRequest } from "@/models/clientModels/SubAccount/IUpdateSubAccountAccessRequest";
import { IUpdateSubAccountRequest } from "@/models/clientModels/SubAccount/IUpdateSubAccountRequest";
import { clientApi } from "@/services/axiosInstance";

export class SubAccountService {
  // SUB-ACCOUNT
  getSubAccounts = async (query: ISubAccountQueryParams) => {
    const response = await clientApi.get<
      IPaginatedResponse<ISubAccountResponse>
    >("/api/sub-accounts", {
      params: query,
    });
    return response.data;
  };

  getSubAccountById = async (id: number | null): Promise<any> => {
    try {
      const response = await clientApi.get<ISubAccountResponse>(
        `/api/sub-accounts/${id}`
      );
      return response.data;
    } catch (error) {
      throw new Error("Unable to fetch subaccounts");
    }
  };

  registerClientSubAccount = async (data: ICreateSubAccountRequest) => {
    const response = await clientApi.post("/api/sub-accounts/register", data);
    return response.data;
  };

  updateClientSubAccount = async ({
    id,
    data,
  }: {
    id: number;
    data: IUpdateSubAccountRequest;
  }) => {
    const response = await clientApi.put(`/api/sub-accounts/${id}`, data);

    return response.data;
  };

  changeSubAccountPassword = async (data: IChangeSubAccountPasswordRequest) => {
    const response = await clientApi.patch(
      `/api/sub-accounts/change-password`,
      data
    );

    return response.data;
  };

  deleteSubAccount = async (data: IDeleteSubAccountRequest) => {
    const response = await clientApi.delete("/api/sub-accounts", {
      data: data,
    });

    return response.data;
  };

  getSubAccountAuthorizedPages = async (id: number | null) => {
    const response = await clientApi.get<ISubAccountAuthorizedPagesResponse>(
      `/api/sub-accounts/authorization/${id}`
    );
    return response.data;
  };

  updateSubAccountAccess = async (request: IUpdateSubAccountAccessRequest) => {
    const response = await clientApi.put(
      "/api/sub-accounts/authorization",
      request
    );
    return response.data;
  };
}

export const _subAccountService = new SubAccountService();
