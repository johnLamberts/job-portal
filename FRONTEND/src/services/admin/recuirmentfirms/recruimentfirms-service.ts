import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { RecruimentFirmsModel } from "@/models/adminModels/recruimentfirms";
import { QueryParams } from "@/models/adminModels/usermaster";
import { adminApi } from "@/services/axiosInstance";

export const getAllRecruitmentFirms = async (queryParams: QueryParams) => {
  const response = await adminApi.post<PaginatedResponse<RecruimentFirmsModel>>(
    "api/recruitment-firms/get-all",
    queryParams
  );
  return response;
};
export const getAllrecruitmentCompaniesEmail = async () => {
  const response = await adminApi.post<RecruimentFirmsModel>(
    "api/recruitment-firms/get-recruitment-emails"
  );
  return response;
};
export const getRecruitmentFirmById = async (id: string | null) => {
  const { data } = await adminApi.get<RecruimentFirmsModel>(
    `api/recruitment-firms/client/${id}`
  );
  console.log(data);
  return data;
};
export const generateExcel = async (ids: string[]) => {
  const response = await adminApi.post("api/recruitment-firms/generate", ids, {
    responseType: "arraybuffer", // Ensure the response is treated as binary data
  });

  if (response.status !== 200) {
    throw new Error("Failed to generate Excel file");
  }
  return { data: response.data, headers: response.headers };
};

export const sendEmailRecruitmentFirms = async (data: FormData) => {
  const response = await adminApi.post(
    "api/recruitment-firms/send-email",
    data
  );
  return response.data;
};

export const getAllRecruitmentFirmsClients = async () => {
  const response = await adminApi.get("api/recruitment-firms/select-all");
  return response.data;
};
export const getCount = async () => {
  const response = await adminApi.get("api/recruitment-firms/count");
  return response.data;
};
