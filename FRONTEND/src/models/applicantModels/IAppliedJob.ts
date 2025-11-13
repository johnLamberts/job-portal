export interface IAppliedJobResponse {
  id: number;
  applicantInformationId: string;
  job: IAppliedJobInformation;
  rawResumeFilePath?: string;
  dateApplied: string;
  createDate: string;
  updateDate?: string;
  status: string;
  canFollowUp: boolean;
}

interface IAppliedJobInformation {
  jobId: number;
  jobTitle: string;
  companyLogoUrl: string;
  companyName: string;
  employmentType: string;
  location: string;
}

export interface IAppliedJobsCountResponse {
  appliedJobsCount: number;
}

export interface ISendFollowUpRequest {
  appliedJobId: number;
}

export interface ICanApplyResponse {
  canApplyForJobs: boolean;
}
