import { IPaginatedQueryParams } from "./IPaginatedQueryModel";

export interface IAppliedApplicantQueryParams extends IPaginatedQueryParams {
  keyword?: string;
  status?: string;
  languages?: string;
  nationality?: string;
  currentSalary?: number;
  expectedSalary?: number;
  currentEmployer?: number;
  location?: string;
  availabilityToStart?: string;
  // For filtering date applied range
  dateAppliedStartRange?: string;
  dateAppliedEndRange?: string;
}
