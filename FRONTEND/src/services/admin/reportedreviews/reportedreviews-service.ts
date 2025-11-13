import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import {
  IClientInformation,
  IReportedReviews,
} from "@/models/adminModels/IReportedReviews";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getAllClients = async (queryParams: QueryParams) => {
  const result = await adminApi.post<PaginatedResponse<IClientInformation>>(
    "/api/reported-reviews/get-all",
    queryParams
  );
  return result.data;
};

export const getPendingReviewsCount = async () => {
  const result = await adminApi.get("/api/reported-reviews/pending-reviews");
  return result.data;
};
export const getClientReviewsById = async (reviewId: number) => {
  const result = await adminApi.get<IReportedReviews>(
    `/api/reported-reviews/client/reviews/${reviewId}`
  );
  return result.data;
};

export const retainReviewById = async (reviewId: number | null) => {
  const result = await adminApi.post<string>(
    `/api/reported-reviews/retain/review/${reviewId}`
  );
  return result.data;
};
export const removeReviewById = async (reviewId: number | null) => {
  const result = await adminApi.post<string>(
    `/api/reported-reviews/remove/review/${reviewId}`
  );
  return result.data;
};
