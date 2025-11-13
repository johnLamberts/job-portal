import { IPaginatedQueryParams } from "./IPaginatedQueryModel";

export interface IAppliedJobQueryParams extends IPaginatedQueryParams {
  jobName?: string;
  keyword?: string;
  industry?: string;
  country?: string;
  company?: string;
  employmentType?: string;
  location?: string;
  status?: string;
}
