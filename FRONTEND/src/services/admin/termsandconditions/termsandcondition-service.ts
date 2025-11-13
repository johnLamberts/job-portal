import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import {
  ITermsAndConditionByModuleName,
  ITermsAndConditions,
  ITermsAndConditionsById,
  ITermsAndConditionsRequest,
  ITermsAndConditionsViewById,
} from "@/models/adminModels/ITermsAndConditions";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getTermsAndConditions = async (queryParams: QueryParams) => {
  const response = await adminApi.post<PaginatedResponse<ITermsAndConditions>>(
    "api/content-management/terms-and-conditions/get-all",
    queryParams
  );
  return response.data;
};
export const getTermsAndConditionsViewById = async (contentId: number) => {
  const response = await adminApi.get<ITermsAndConditionsViewById>(
    `api/content-management/terms-and-conditions/view/content/${contentId}`
  );
  return response.data;
};

export const getTermsAndConditionsById = async (contentId: number) => {
  const response = await adminApi.get<ITermsAndConditionsById>(
    `api/content-management/terms-and-conditions/content/${contentId}`
  );
  return response.data;
};

export const getTermsAndConditionByModuleName = async (params: {
  moduleName: string;
  language: string;
}): Promise<ITermsAndConditionByModuleName> => {
  const response = await adminApi.get<ITermsAndConditionByModuleName>(
    `api/content-management/terms-and-conditions/module/`,
    { params }
  );
  console.log(response.data);
  return response.data;
};
export const createTermsAndConditions = async (
  data: ITermsAndConditionsRequest
) => {
  const response = await adminApi.post(
    "api/content-management/terms-and-conditions/create",
    data
  );
  return response.data;
};

export const updateTermsAndConditions = async (
  data: ITermsAndConditionsRequest,
  id: number
) => {
  const response = await adminApi.put(
    `api/content-management/terms-and-conditions/update/${id}`,
    data
  );
  return response.data;
};

export const deleteTermsAndConditions = async (contentId: number) => {
  const response = await adminApi.put(
    `api/content-management/terms-and-conditions/delete/${contentId}`
  );
  return response.data;
};

// export const getAllPageModule = async () => {
//     const response = await adminApi.get<IPageMasterModuleResponse[]>("api/pagemaster/modules");
//     return response.data;
// }
