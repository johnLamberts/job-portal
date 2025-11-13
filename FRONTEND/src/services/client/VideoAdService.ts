import {
  ICreateVideoAdRequest,
  IEditVideoAdRequest,
  IRepostVideoAdRequest,
} from "@/models/clientModels/VideoManagement/IVideoRequest";
import { clientApi } from "../axiosInstance";
import { IVideoAdsResponse } from "@/models/clientModels/VideoManagement/IVideoAdsResponse";
import { QueryParams } from "@/models/adminModels/usermaster";

export class VideoAdService {
  getVideoAdsForShowcase = async () => {
    const response = await clientApi.get<IVideoAdsResponse[]>(
      "/api/video-ads/for-showcase"
    );

    return response.data;
  };

  incrementVideoViewCount = async (videoID: number) => {
    const response = await clientApi.post(
      "/api/video-ads/increment-viewcount/" + videoID
    );

    return response.data;
  };

  getVideoAdCredits = async () => {
    try {
      const response = await clientApi.get(
        "/api/video-ads/get-videoads-credits"
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };

  getVidValidity = async () => {
    const response = await clientApi.get<IVideoAdsResponse[]>(
      "/api/video-ads/validity"
    );

    return response.data;
  };

  getVideoAds = async (params: QueryParams): Promise<any> => {
    const response = await clientApi.post("/api/video-ads", params);
    console.log(response.data);
    return response.data;
  };

  postVideoAd = async (data: ICreateVideoAdRequest) => {
    const formData = new FormData();
    if (data.videoFile) {
      formData.append("videoFile", data.videoFile);
    }
    formData.append("videoName", data.videoName);
    formData.append("startDate", data.startDate.toString());
    formData.append("noOfMonths", data.noOfMonths.toString());
    formData.append("thumbnailName", data.thumbnailName);
    formData.append("thumbnailFile", data.thumbnailFile);

    const response = await clientApi.post<{ message: string }>(
      "/api/video-ads/create",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  };

  editVideoAd = async (data: IEditVideoAdRequest) => {
    const formData = new FormData();
    if (data.videoFile) {
      formData.append("videoFile", data.videoFile);
    }
    formData.append("videoName", data.videoName);
    formData.append("videoId", data.videoId.toString());
    formData.append("thumbnailName", data.thumbnailName);
    formData.append("thumbnailFile", data.thumbnailFile);

    const response = await clientApi.put<{ message: string }>(
      "/api/video-ads",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };

  repostVideoAd = async (data: IRepostVideoAdRequest) => {
    const response = await clientApi.post<{ message: string }>(
      "/api/video-ads/repost",
      data
    );

    return response.data;
  };

  deleteVideoAd = async (videoAdId: number | null) => {
    const response = await clientApi.delete<{ message: string }>(
      `/api/video-ads/${videoAdId}`
    );
    return response.data;
  };
}

export const _clientVideoAdService = new VideoAdService();
