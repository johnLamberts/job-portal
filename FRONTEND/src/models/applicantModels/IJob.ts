import { IPreferredSkillResponse } from "../clientModels/Job/IJobResponse";

export interface IJobResponse {
  id: number;
  clientId: string;
  company?: ICompanyInformation;
  title: string;
  workLocation: string;
  country: string;
  setup: string;
  workingSchedule: string;
  workingTime?: string;
  daysOff?: string;
  requiredLanguages: JobLanguage[];
  employmentType: string;
  monthlySalaryCurrency?: string;
  monthlySalaryRangeFrom?: number;
  monthlySalaryRangeTo?: number;
  description: string;
  isAdvertisePrivately: boolean;
  createDate: string;
  expirationDate: string;
  isExpired: boolean;
  isSaved: boolean;
  hasApplied: boolean;
  preferredSkills: IPreferredSkillResponse[];
}

export interface IJobDetailResponse extends IJobResponse {
  benefits: string;
  hiringProcess: string;
  requirements: string;
}

interface ICompanyInformation {
  id: string;
  name: string;
  industry: string;
  logoUrl?: string;
  companyType: string;
  membershipType: string;
}

interface JobLanguage {
  id: number;
  jobId: number;
  languageName: string;
}

export interface JobLanguagesCount {
  languageName: string;
  count: number;
}

export interface INoOfJobsPerCountryData {
  countryName: string;
  count: number;
}
