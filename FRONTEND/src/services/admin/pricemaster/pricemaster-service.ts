import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getTypeListTable = async(queryParams: QueryParams) => {
  const { data } = await adminApi.get<TypeListModel>("/api/typelist/get-all-records", {
      params: queryParams
  });
  return data;
}