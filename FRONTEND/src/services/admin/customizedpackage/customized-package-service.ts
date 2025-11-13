import {
  ICreateCustomizedPackage,
  ICustomizedPackageHistory,
  ICustomizedPackageTable,
  IGetClientDto,
  IUpdateCustomizedPackage,
} from "@/models/adminModels/ICustomizedPackage";
import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getCustomizedPackages = async (
  queryParams: QueryParams
): Promise<PaginatedResponse<ICustomizedPackageTable>> => {
  const response = await adminApi.post<
    PaginatedResponse<ICustomizedPackageTable>
  >("api/customized-packages/get-all", queryParams);
  return response.data;
};

export const getClients = async () => {
  const response = await adminApi.get<IGetClientDto[]>(
    "api/customized-packages/clients"
  );
  return response.data;
};

export const createCustomizedPackage = async (
  data: ICreateCustomizedPackage
) => {
  const response = await adminApi.post("api/customized-packages", data);
  return response.data;
};

export const generateHistoryExcel = async () => {
  const response = await adminApi.post(
    "api/customized-packages/generate",
    {}, // empty body
    {
      responseType: "arraybuffer", // this must be in the config object
    }
  );

  return response;
};

export const getCustomizedPackagesHistory = async (
  queryParams: QueryParams
) => {
  const response = await adminApi.get<
    PaginatedResponse<ICustomizedPackageHistory[]>
  >("api/customized-packages/history", { params: queryParams });
  return response.data;
};

export const getCustomizedPackageById = async (
  customizedPackageId: number | null
) => {
  const response = await adminApi.get<IUpdateCustomizedPackage>(
    `api/customized-packages/${customizedPackageId}`
  );
  return response.data;
};
export const updateCustomizedPackage = async (
  data: IUpdateCustomizedPackage,
  customizedPackageId: number | null
) => {
  const response = await adminApi.put(
    `api/customized-packages/${customizedPackageId}`,
    data
  );
  return response.data;
};
export const deleteCustomizedPackage = async (customizedPackageId: number) => {
  const response = await adminApi.put(
    `api/customized-packages/delete-package/${customizedPackageId}`
  );
  return response.data;
};
