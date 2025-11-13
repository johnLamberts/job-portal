export interface IDashboardRquest {
  clientVerified: number;
  activeSubscription: number;
  pendingVerification: number;
  reportedReviews: number;
}

export interface IDashboardOverviewRequest {
  month: string;
  client: number;
  applicant: number;
}
