import { IPaginatedQueryParams } from "./IPaginatedQueryModel";

export interface IHIringCompanyQueryParams extends IPaginatedQueryParams {
  companyName?: string;
  industry?: string;
  companySize?: string;
  countryCity: Array<{ country: string; city: string }>;
}
