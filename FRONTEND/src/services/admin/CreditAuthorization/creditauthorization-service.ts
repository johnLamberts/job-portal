import { CreditAuth } from "@/models/adminModels/CreditAuthorization";
import { IFreeTrial } from "@/models/adminModels/ICustomizedPackage";
import {
  IPageMaster,
  IRequestPageMasterAuthorizationAdminDto,
} from "@/models/adminModels/pagemaster";
import { QueryParams } from "@/models/adminModels/queryparams";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { adminApi } from "@/services/axiosInstance";

// ------ //
export const getClientProfile = async (queryParams: QueryParams) => {
  console.log(queryParams);
  const { data } = await adminApi.post<PaginatedResponse<CreditAuth>>(
    "/api/CreditAuth/get-all",
    queryParams
  );
  return data;
};

export const getAllPagesWithAccessByClientId = async (id: string) => {
  if (!id) {
    return null;
  }
  const result = await adminApi.get<IPageMaster>(
    `/api/CreditAuth/get-all/pages/access/client/${id}`
  );
  return result.data;
};

export const updateCreateClientAccess = async (
  data: IRequestPageMasterAuthorizationAdminDto[],
  appUserId: string
) => {
  console.log(data);
  const result = await adminApi.post(
    `/api/CreditAuth/page/user/update/${appUserId}`,
    data
  );
  return result.data;
};

export const getFreeTrialCustomizedPackage = async (id: string) => {
  const result = await adminApi.get<IFreeTrial>(
    `api/customized-packages/free-trial/${id}`
  );
  return result.data;
};

export const createUpdateFreeTrial = async (
  userId: string,
  formData: IFreeTrial
) => {
  const result = await adminApi.post(
    `api/customized-packages/free-trial/${userId}`,
    formData
  );

  return result.data;
};

export const activateFreeTrial = async (orderReferenceId: string) => {
  const result = await adminApi.post(
    `api/customized-packages/free-trial/activate/${orderReferenceId}`
  );

  return result.data;
};
