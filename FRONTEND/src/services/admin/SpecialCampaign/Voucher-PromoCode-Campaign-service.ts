import { adminApi } from "@/services/axiosInstance";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import {
  IActivation,
  ICreateVoucherPromoCode,
  IUpdateVoucherPromoCode,
  IVoucherPromoCode,
} from "@/models/adminModels/IVoucherPromocode";
import { IGetClientDto } from "@/models/adminModels/ICustomizedPackage";

export const getVoucherPromoCodeCampaign = async (queryParams: QueryParams) => {
  const { data } = await adminApi.get<PaginatedResponse<IVoucherPromoCode>>(
    "api/promocode-voucher/get-voucher-promocode",
    {
      params: queryParams,
    }
  );
  return data;
};

export const insertPromoCodeCampaign = async (
  data: ICreateVoucherPromoCode
): Promise<void> => {
  console.log(data, "Insert Promo Code");
  const result = await adminApi.post(
    "/api/promocode-voucher/insert-promocode-campaign",
    data
  );
};

export const activationPromoCodeCampaign = async (
  data: IActivation
): Promise<void> => {
  console.log(data, "Activation of Promo Code");
  const result = await adminApi.post(
    "/api/promocode-voucher/activate-promocode-campaign",
    data
  );
};

export const updatePromoCodeCampaign = async (
  data: IUpdateVoucherPromoCode
): Promise<void> => {
  console.log(data, "Update Promo Code");
  const result = await adminApi.post(
    "/api/promocode-voucher/update-voucher-promocode-campaign",
    data
  );
};

export const getClients = async () => {
  const response = await adminApi.get<IGetClientDto[]>(
    "api/promocode-voucher/clients"
  );
  return response.data;
};
