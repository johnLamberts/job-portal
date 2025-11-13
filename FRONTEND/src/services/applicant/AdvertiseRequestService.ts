import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { IAdvertiseRequest } from "@/models/applicantModels/IAdvertiseRequest";
import { adminApi } from "../axiosInstance";

export const createAdvertiseRequest = async (data: IAdvertiseRequest) => {
  const response = await adminApi.post<IPaginatedResponse<boolean>>(
    "/api/advertise-with-us?",
    data,
  );

  return response.data;
};
