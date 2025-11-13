import { QueryParams } from "@/models/adminModels/queryparams";
import { TypeListModel } from "@/models/adminModels/typelist";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { adminApi } from "@/services/axiosInstance";

export const getTypeListTable = async (queryParams: QueryParams) => {
  const { data } = await adminApi.post<PaginatedResponse<TypeListModel>>(
    "/api/typelist/get-all-records",
    queryParams
  );
  return data;
};

export const createTypeList = async (data: TypeListModel): Promise<void> => {
  const result = await adminApi.post("/api/typelist/insert", data);
  console.log(result.data);
};
export const updateTypeList = async (data: TypeListModel): Promise<void> => {
  console.log("updateTypeList", data);
  const result = await adminApi.put(
    `/api/typelist/update/type/${data.id}`,
    data
  );
  console.log(result.data);
};
export const getTypeListById = async (
  id: number | null
): Promise<TypeListModel | null> => {
  if (!id) return null;
  try {
    const { data } = await adminApi.get<TypeListModel>(
      `/api/typelist/type/${id}`
    );
    console.log(data);
    return data;
  } catch (error) {
    console.error("Error fetching type by ID:", error);
    return null;
  }
};

export const deleteTypeList = async (id: number): Promise<void> => {
  const result = await adminApi.put(`/api/typelist/delete/type/${id}`);
  console.log(result.data);
};
