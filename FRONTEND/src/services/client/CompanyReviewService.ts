import { clientApi } from "../axiosInstance";
import {
  IReportResponse,
  IReportReviewRequest,
} from "@/client/pages/Reviews/components/ReportReviewDialog";

export interface IReviewResponse {
  reviewId: number;
  userName: string;
  clientId: string;
  clientInformation: string;
  message: string;
  rating: number;
  isReported: string;
  createDate: string;
  updateDate: string;
}

export class CompanyReviewService {
  getReviews = async (selectedRating?: number) => {
    const response = await clientApi.get<IReviewResponse[]>(
      "/api/company-reviews",
      {
        params: {
          ratingFilter: selectedRating,
        },
      }
    );

    return response.data;
  };

  reportReview = async (reviewToReport: IReportReviewRequest) => {
    const response = await clientApi.post<IReportResponse>(
      `/api/company-reviews/report/${reviewToReport.reviewId}`,
      reviewToReport
    );

    return response.data;
  };
}

export const _companyReviewService = new CompanyReviewService();
