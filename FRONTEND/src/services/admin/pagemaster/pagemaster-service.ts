import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import {
  IPageMaster,
  IPageMasterRequest,
} from "@/models/adminModels/pagemaster";
import { QueryParams } from "@/models/adminModels/usermaster";
import { adminApi } from "@/services/axiosInstance";

export interface IPageMasterQueryParams extends QueryParams {
  roleName?: string;
}

export const getPageMasterTable = async (
  queryParams: IPageMasterQueryParams
) => {
  const { data } = await adminApi.get<PaginatedResponse<IPageMaster>>(
    "/api/pagemaster/get-all-records",
    {
      params: queryParams,
    }
  );
  return data;
};

export const registerPage = async (data: IPageMasterRequest): Promise<void> => {
  console.log("IpageMasterRequest", data);
  const result = await adminApi.post("/api/pagemaster/insert", data);
  console.log(result.data);
};
export const updatePage = async (data: IPageMasterRequest): Promise<void> => {
  const result = await adminApi.put(
    `/api/pagemaster/update/page/${data.pageMasterId}`,
    data
  );
  return result.data;
};

export const getPageMasterByPageName = async (id: number | null) => {
  if (!id) return null;
  try {
    const { data } = await adminApi.get<IPageMaster>(
      `/api/pagemaster/page/${id}`
    );
    return data;
  } catch (error) {
    console.error("Error fetching position by ID:", error);
    return null;
  }
};

export const deletePage = async (
  pageMasterID: number | null
): Promise<void> => {
  const result = await adminApi.put(
    `/api/pagemaster/delete/page/${pageMasterID}`
  );
  return result.data;
};
