import { IPaginatedQueryParams } from "./IPaginatedQueryModel";

export interface IPostedJobQueryParams extends IPaginatedQueryParams {
  jobName?: string;
  location?: string;
  workSetUp?: string;
}
