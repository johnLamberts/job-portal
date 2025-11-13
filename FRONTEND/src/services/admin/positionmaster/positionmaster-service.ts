import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { Position } from "@/models/adminModels/positionmaster";
import { QueryParams } from "@/models/adminModels/usermaster";
import { adminApi } from "@/services/axiosInstance";

export const getPositionMasterTable = async (queryParams: QueryParams) => {
  const { data } = await adminApi.post<PaginatedResponse<Position>>(
    "/api/positionmaster/get-all-records",
    queryParams
  );

  return data;
};

export const registerPosition = async (data: Position): Promise<void> => {
  const result = await adminApi.post("/api/positionmaster/insert", data);
  return result.data;
};
export const updatePosition = async (data: Position): Promise<void> => {
  const result = await adminApi.put(
    `/api/positionmaster/update-position/position/${data.positionId}`,
    data
  );
  return result.data;
};

export const getPositionById = async (
  id: string | null
): Promise<Position | null> => {
  if (!id) return null;
  try {
    const { data } = await adminApi.get<Position>(
      `/api/positionmaster/position/${id}`
    );
    return data;
  } catch (error) {
    console.error("Error fetching position by ID:", error);
    return null;
  }
};

export const deletePosition = async (
  positionId: string | null
): Promise<void> => {
  const result = await adminApi.put(
    `/api/positionmaster/delete/position/${positionId}`
  );
  return result.data;
};
