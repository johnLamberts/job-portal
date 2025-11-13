import { IPaginatedQueryParams } from "./IPaginatedQueryModel";

export interface IAdvanceJobQueryParams extends IPaginatedQueryParams {
  monthlySalaryRangeCurrency?: string;
  monthlySalaryRangeFrom?: number;
  monthlySalaryRangeTo?: number;
}

export interface IJobQueryParams extends IAdvanceJobQueryParams {
  keyword?: string;
  jobName?: string;
  countryCity?: Array<{
    country: string;
    city: string;
  }>;
  languages?: string[];
  employmentType?: string[];
  industry?: string;
  workSetup?: string;
  workSchedule?: string;
}

// interface IJobLanguagesQueryParams {
//   languageName: string;
// }
