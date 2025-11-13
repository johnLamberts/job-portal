import { QueryParams } from "@/models/adminModels/usermaster";
import { clientApi } from "../../axiosInstance";

import {
  IBannerResponseDto,
  ICreateBannerRequest,
  IEditBannerRequest,
  IRepostBannerRequest,
} from "@/models/clientModels/Banner/IBanner";

const bannerURL = "/api/Banner/";

export const getBannerList = async (params: QueryParams): Promise<any> => {
  try {
    const response = await clientApi.post(`/api/Banner/banner-list`, params);
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};

export const getBannerAdCredits = async () => {
  try {
    const response = await clientApi.get("/api/Banner/get-bannerads-credits");
    return response.data;
  } catch (error: any) {
    throw error.response ? error.response.data : error;
  }
};

export const getBannerDetails = async (id: string): Promise<any> => {
  try {
    //const response = await clientApi.get(`/api/Banner/banner-list/?id=${id}`);
    const response = await clientApi.get(`/api/Banner/banner-list/${id}`);
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
export const getCalendarDate = async (): Promise<any> => {
  try {
    const response = await clientApi.get(`/api/Banner/highlightdates/`);
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch banner slots");
  }
};

export const getBannerCalendarDate = async (
  year: string,
  month: string
): Promise<any> => {
  try {
    //const response = await clientApi.get(`/api/Banner/highlightdates/`);
    const response = await clientApi.get(`/api/Banner/banner-calendar-slots`);
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch banner slots");
  }
};

export const getActiveBanners = async () => {
  const response = await clientApi.get<IBannerResponseDto[]>(
    "/api/Banner/for-showcase",
    
  );

  return response.data;
};

export const saveBanner = async (data: ICreateBannerRequest): Promise<any> => {
  try {
    const formData = new FormData();
    // formData.append("id", data.id);
    // formData.append("view_count", data.view_count);
    // formData.append("exprd_date", data.exprd_date);
    // formData.append("FileExtension", data.FileExtension);
    // formData.append("FilePath", data.FilePath);

    // formData.append("BannerFilePath", data.BannerFilePath?.name ?? "");
    // formData.append("id", data.id);
    // formData.append("valid_from", data.valid_from);
    // formData.append("period_no", String(data.noMonths));
    // const files = [data.BannerFilePath];
    // const fileTypes = [files[0].fileType];

    // files.forEach((file, index) => {
    //   if (file instanceof File) {
    //     formData.append("files", file, file.name);
    //     formData.append("fileTypes", fileTypes[index]);
    //   }
    // });

    formData.append("bannerName", data.bannerName);
    formData.append("BannerFilePath", data.bannerFilePath);
    formData.append("ValidFrom", data.validFrom.toDateString());
    formData.append("NoOfMonths", data.noOfMonths.toString());

    const response = await clientApi.post<{ message: string }>(
      "/api/Banner",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "application/json",
        },
      }
    );

    return response.data;
  } catch (error: any) {
    console.log(error.response.data);
    return Promise.reject(error);
    //throw new Error("Unable to fetch subaccounts");
    //return "111";
  }
};

export const repostBanner = async (request: IRepostBannerRequest) => {
  const response = await clientApi.post<{ message: string }>(
    "/api/Banner/repost",
    request
  );

  return response.data;
};

export const editBanner = async (request: IEditBannerRequest) => {
  const formData = new FormData();

  formData.append("bannerName", request.bannerName);
  formData.append("BannerFilePath", request.bannerFilePath);
  formData.append("BannerId", request.bannerId.toString());

  const response = await clientApi.put<{ message: string }>(
    "/api/banner",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    }
  );

  return response.data;
};

export const deleteBanner = async (id: string): Promise<any> => {
  try {
    //const response = await clientApi.get(`/api/Banner/banner-list/?id=${id}`);
    const response = await clientApi.post(`/api/Banner/banner-delete/${id}`);
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
