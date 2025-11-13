import {
  ICanPostReviewResponse,
  ICompanyReviewResponse,
  ICompanyReviewsResponse,
  ICreatePostReviewRequest,
} from "@/models/applicantModels/ICompanyReview";
import { applicantApi, clientApi } from "../axiosInstance";
import {
  IReportResponse,
  IReportReviewRequest,
} from "@/client/pages/Reviews/components/ReportReviewDialog";

export class CompanyReviewService {
  getCompanyReviewsById = async (companyId: string, ratingFilter?: number) => {
    const response = await applicantApi.get<ICompanyReviewsResponse>(
      `/api/company-reviews/${companyId}?` +
        (ratingFilter
          ? new URLSearchParams({ ratingFilter: String(ratingFilter) })
          : ""),
    );
    return response.data;
  };

  postCompanyReview = async (newReview: ICreatePostReviewRequest) => {
    const response = await applicantApi.post<ICompanyReviewResponse>(
      `/api/company-reviews/${newReview.companyId}`,
      newReview,
    );

    return response.data;
  };

  canUserPostReview = async (companyId: string) => {
    const response = await applicantApi.get<ICanPostReviewResponse>(
      `/api/company-reviews/can-post-review/${companyId}`,
    );
    return response.data;
  };

  getReviews = async () => {
    const response = await clientApi.get<ICompanyReviewResponse[]>(
      "/api/company-reviews",
    );

    return response.data;
  };

  reportReview = async (reviewToReport: IReportReviewRequest) => {
    const response = await clientApi.post<IReportResponse>(
      `/api/company-reviews/report/${reviewToReport.reviewId}`,
      reviewToReport,
    );

    return response.data;
  };
}

export const _companyReviewService = new CompanyReviewService();
