import { adminApi } from "../../axiosInstance";
import {
  IChangePassword,
  QueryParams,
  UserInfo,
  UserMaster,
} from "@/models/adminModels/usermaster";
import {
  IPageMaster,
  IRequestPageMasterAuthorizationAdminDto,
} from "@/models/adminModels/pagemaster";

export const getUserMasterTable = async (queryParams: QueryParams) => {
  const { data } = await adminApi.get<UserMaster>(
    "/api/usermaster/get-all-records",
    {
      params: queryParams,
    }
  );
  return data;
};
export const getUserInfo = async (
  employeeId: string | null
): Promise<UserInfo> => {
  const result = await adminApi.get<UserInfo>(
    `/api/usermaster/getdetails/${employeeId}`
  );
  console.log(result.data);
  return result.data;
};

export const deleteUser = async (appUserId: string | null): Promise<void> => {
  const result = await adminApi.put(`/api/usermaster/delete/user/${appUserId}`);
  return result.data;
};

export const getAllPagesWithAccessById = async (id: string) => {
  const result = await adminApi.get<IPageMaster>(
    `/api/usermaster/get-all/pages/access/user/${id}`
  );
  return result.data;
};

// export const getAllPagesWithAccessById = async (id: string) => {
//   const result = await adminApi.get(`/api/page-authorization/getall/pages/user/${id}`);
//   return result.data;
// }
export const updateCreateAccess = async (
  data: IRequestPageMasterAuthorizationAdminDto,
  appUserId: string
) => {
  console.log(data);
  const result = await adminApi.post(
    `/api/page-authorization/page/user/update/${appUserId}`,
    data
  );
  return result.data;
};

export const changePassword = async (
  data: IChangePassword,
  id: string | null
) => {
  const result = await adminApi.put(`/api/usermaster/${id}/password`, data);
  return result.data;
};
