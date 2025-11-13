export interface ICreateJobRequest {
  title: string;
  workLocation: string;
  country: string;
  setup: string;
  workingSchedule: string;
  workingTime?: string;
  daysOff?: string;
  requiredLanguages: ICreateJobLanguage[];
  employmentType: string;
  monthlySalaryCurrency: string | number;
  monthlySalaryRangeFrom: string | number;
  monthlySalaryRangeTo: string | number;
  isNegotiable: boolean;
  requirements: string;
  description: string;
  benefits: string;
  hiringProcess: string;
  preferredSkills: ICreateJobPreferredSkill[];
  jobIndustryTags: ICreateJobIndustryTag[];
  IsAdvertisePrivately: boolean;
  monthExpiration: number | null;
}

export interface ICreateJobLanguage {
  languageName: string;
}

export interface ICreateJobPreferredSkill {
  skillName: string;
}

export interface ICreateJobIndustryTag {
  industryName: string;
}

export interface IUpdateJobPostRequest extends ICreateJobRequest {
  jobId: number;
}

export interface IRepostJobPostRequest {
  jobId: number;
  noOfMonthsValidity: number;
}
