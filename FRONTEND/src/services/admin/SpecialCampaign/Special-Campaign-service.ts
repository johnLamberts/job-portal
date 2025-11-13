import {
  ICreateSpecialCampaign,
  IPackage,
  ISpecialCamapaignDto,
  ReactivateSpecialCampaign,
} from "@/models/adminModels/ISpecialCampaign";
import { adminApi, clientApi } from "@/services/axiosInstance";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import { IInvoiceResponse } from "@/models/adminModels/IInvoice";
import { IOrderSpecialCampaignRequest } from "@/models/adminModels/IOrder";

export const getSpecialCampaign = async (): Promise<ISpecialCamapaignDto[]> => {
  const response = await adminApi.get<ISpecialCamapaignDto[]>("api/campaign");
  return response.data;
};

export const getSpecialCampaignById = async (specialCampaignId: number) => {
  const response = await adminApi.get<ISpecialCamapaignDto>(
    `api/campaign/${specialCampaignId}`
  );
  return response.data;
};

export const getSpecialCampaignHistory = async (queryParams: QueryParams) => {
  const { data } = await adminApi.get<PaginatedResponse<IPackage>>(
    "api/campaign/get-history",
    {
      params: queryParams,
    }
  );
  return data;
};

export const insertSpecialCampaign = async (
  data: ICreateSpecialCampaign
): Promise<void> => {
  const result = await adminApi.post(
    "/api/campaign/insert-special-campaign",
    data
  );
};

export const updateSpecialCampaign = async (data: ICreateSpecialCampaign) => {
  const response = await adminApi.post(
    "api/campaign/update-special-campaign",
    data
  );
  return response.data;
};

export const deleteSpecialCampaign = async (id: number): Promise<void> => {
  const response = await adminApi.delete(`/api/campaign/delete_campaign/${id}`);
  return response.data;
};

export const reactivateSpecialCampaign = async (
  data: ReactivateSpecialCampaign
) => {
  const response = await adminApi.post(
    "api/campaign/reactivate-special-campaign",
    data
  );
  return response.data;
};

export const getActiveCampaigns = async () => {
  const response = await clientApi.get<IPackage[]>("api/active-campaigns");
  return response.data;
};

export const orderCampaignItemViaInvoice = async (
  order: IOrderSpecialCampaignRequest
) => {
  const response = await adminApi.post<IInvoiceResponse>(
    "api/orders/campaign-package/invoice",
    order
  );

  return response.data;
};
