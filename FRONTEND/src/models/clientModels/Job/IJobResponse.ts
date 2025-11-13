export interface IJobResponse {
  id: number;
  clientId: string;
  client: ICompanyDetailResponse;
  title: string;
  workLocation: string;
  country: string;
  setup: string;
  workingSchedule: string;
  workingTime?: string;
  daysOff?: string;
  requiredLanguages: IJobLanguageResponse[];
  employmentType: string;
  monthlySalaryCurrency?: string | number;
  monthlySalaryRangeFrom?: string | number;
  monthlySalaryRangeTo?: string | number;
  description: string;
  preferredSkills: IPreferredSkillResponse[];
  jobIndustryTags: IJobIndustryTagResponse[];
  isAdvertisePrivately: boolean;
  createDate: string;
  expirationDate: string;
  isExpired: boolean;
  canBeEdited: boolean;
  isSaved: boolean;
  isSuspended: boolean;
  hasApplied: boolean;
  totalViewCount: number;
  totalSaveCount: number;
  totalAppliedCount: number;
  status: number;
  duration: number; //months
}

export interface IJobDetailResponse extends IJobResponse {
  benefits: string;
  hiringProcess: string;
  requirements: string;
}

interface ICompanyDetailResponse {
  id: number;
  name: string;
  industry: string;
  logoUrl?: string;
}

interface IJobLanguageResponse {
  id: number;
  jobId: number;
  languageName: string;
}

export interface IPreferredSkillResponse {
  id: number;
  jobId: number;
  skillName: string;
}

export interface IJobIndustryTagResponse {
  id: number;
  jobId: number;
  industryName: string;
}
