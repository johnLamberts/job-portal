import { HiringCompaniesModel } from "@/models/adminModels/hiringcompanies";
import { QueryParams } from "@/models/adminModels/queryparams";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { adminApi, clientApi } from "@/services/axiosInstance";

export const getAllHiringCompanies = async (queryParams: QueryParams) => {
  //console.log(queryParams);
  const response = await adminApi.post<PaginatedResponse<HiringCompaniesModel>>(
    "api/hiring-companies/get-all",
    queryParams
  );
  return response;
};

export const getAllHiringCompaniesEmail = async () => {
  const response = await adminApi.post<HiringCompaniesModel>(
    "api/hiring-companies/get-hiringcompanies-emails"
  );
  return response;
};

export const getHiringCompanyById = async (id: string) => {
  console.log("getHiringCompanyById");
  const { data } = await adminApi.get<HiringCompaniesModel>(
    `api/hiring-companies/client/${id}`
  );
  console.log(data);
  return data;
};
export const generateExcel = async (ids: string[]) => {
  const response = await adminApi.post("api/hiring-companies/generate", ids, {
    responseType: "arraybuffer", // Ensure the response is treated as binary data
  });

  if (response.status !== 200) {
    throw new Error("Failed to generate Excel file");
  }
  return { data: response.data, headers: response.headers };
};

// export const getClientProfileById = async (clientId: string) => {
//   const response = await adminApi.post<IMainAccountProfileResponse>(
//     `api/hiring-companies/profile/${clientId}`
//   );
//   return response.data
// };

export const getClientProfileById = async ({
  clientId,
  queryParams,
}: {
  clientId: string;
  queryParams: QueryParams;
}): Promise<any> => {
  try {
    const response = await adminApi.post(
      `api/hiring-companies/profile/${clientId}`,
      queryParams
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
export const getClientVideoById = async ({
  clientId,
  queryParamsVideo,
}: {
  clientId: string;
  queryParamsVideo: QueryParams;
}): Promise<any> => {
  try {
    const response = await adminApi.post(
      `api/hiring-companies/profile/${clientId}/videos`,
      queryParamsVideo
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};

export const saveRemovePost = async ({
  removetype,
  removeid,
}: {
  removetype: string;
  removeid: number;
}): Promise<any> => {
  try {
    const response = await adminApi.post(
      `api/hiring-companies/remove-post/${removetype}/${removeid}`
    );
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};

export const getClientPostedJobsById = async (
  clientId: string,
  queryParams: QueryParams
) => {
  const response = await adminApi.post<IJobResponse>(
    `api/hiring-companies/profile/posted-jobs/${clientId}`,
    queryParams
  );

  return response.data;
};

export const sendEmailHiringCompanies = async (data: FormData) => {
  const response = await adminApi.post("api/hiring-companies/send-email", data);
  return response.data;
};

export const getAllHiringCompaniesClients = async () => {
  const response = await adminApi.get("api/hiring-companies/select-all");
  return response.data;
};
export const getCount = async () => {
  const response = await adminApi.get("api/hiring-companies/count");
  return response.data;
};

export const suspendClient = async (id: string): Promise<void> => {
  console.log(id);
  const response = await adminApi.post(`/api/hiring-companies/suspend/${id}`);
  return response.data;
};

export const suspendClientLogout = async () => {
  try {
    console.log("dumaan!");
    const refreshToken = localStorage.getItem("refreshToken");
    if (refreshToken) {
      await clientApi.post("/api/Auth/revoke-token", { refreshToken });
    }
  } catch (error) {
    console.error("Error revoking token:", error);
  } finally {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    window.location.href = "/client/login";
  }
};
