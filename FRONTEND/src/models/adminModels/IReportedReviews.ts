//table
export interface IClientInformation {
  clientId: string; // client id
  companyName: string;
  companyType: string;
  dateReported: string;
  rating: number;
  reviewerName: string; //applicant name
  nationality: string;
  reasonForReporting: string;
  reportedReviews: IReportedReviews[];
  reviewId: number;
  reviewStatus: "Reviewed" | "Pending";
}

export interface IReportedReviews {
  userName: string;
  rating: number;
  dateReported: Date | null;
  isReported: boolean;
  isSettled: boolean;
  createDate: Date;
  reviewStatus: string;
  applicantReviewDto: IApplicantReview;
  clientReviewDto: IClientReview;
}
export interface IClientReview {
  companyName: string;
  country: string;
  reasonForReporting: string;
  dateReported: string;
  descriptionOfReport: string;
}
export interface IApplicantReview {
  firstName: string;
  lastName: string;
  nationality: string;
  email: string;
  country: string;
  message: string;
  dateCreated: string;
}

export interface ISearchReportedReviews {
  companyName?: string;
  rating?: number;
  dateFrom?: Date;
  dateTo?: Date;
  reasonForReporting?: string;
  status?: ("reviewed" | "pending")[];
}
