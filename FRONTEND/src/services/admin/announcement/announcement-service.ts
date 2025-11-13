import {
  IAnnouncement,
  IAnnouncementCount,
} from "@/models/adminModels/IAnnouncement";
import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getAllAnnouncement = async (queryParams: QueryParams) => {
  const { data } = await adminApi.get<PaginatedResponse<IAnnouncement>>(
    "/api/announcement/get_announcement_list",
    {
      params: queryParams,
    },
  );
  return data;
};

export const deleteAnnouncement = async (id: number): Promise<void> => {
  console.log(id);
  const response = await adminApi.delete(
    `/api/announcement/delete_announcement/${id}`,
  );
  return response.data;
};

export const insertAnnouncement = async (
  data: IAnnouncement,
): Promise<void> => {
  const result = await adminApi.post("/api/announcement/upload", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  console.log(result.data);
};

export const getAnnouncmentsCount = async (): Promise<IAnnouncementCount> => {
  const response = await adminApi.get("/api/announcement/counts");
  return response.data.data;
};

export const getLatestAnnoucement = async (): Promise<IAnnouncement> => {
  const response = await adminApi.get("/api/announcement/latest-announcement");
  return response.data;
};
