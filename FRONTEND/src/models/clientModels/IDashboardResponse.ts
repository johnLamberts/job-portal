interface Announcement {
  adminUploadID: number;
  content: string;
  title: string;
  length: number;
}

export interface IDashboardResponse {
  activeJobsCount: number;
  appliedApplicantCount: number;
  reviewCount: number;
  clientInformationId: string;
  announcements: Announcement[];
  length: number;
}

export interface ProfileVisitResponse<T> {
  code: boolean;
  status: string;
  message: string;
  data: T;
}
interface MonthlyVisitsData {
  monthlyVisits: ProfileVisitsDto[];
  trendMessage: string;
}

interface ProfileVisitsDto {
  month: string;
  count: number;
  anonymousCount: number;
}
