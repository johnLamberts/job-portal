export interface ICompanyReviewResponse {
  reviewId: number;
  userName: string;
  rating: number;
  message: string;
  isReported: boolean;
  createDate: string;
  updateDate?: string;
}

export interface ICompanyReviewsResponse {
  companyReviews: Array<ICompanyReviewResponse>;
  averageReview: number;
  count: number;
}

export interface ICreatePostReviewRequest {
  companyId: string;
  rating: number;
  message: string;
}

export interface ICanPostReviewResponse {
  canPostReview: boolean;
}
