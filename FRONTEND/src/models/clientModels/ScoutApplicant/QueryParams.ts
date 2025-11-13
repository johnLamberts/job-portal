import { IScoutApplicantRequest } from "./IScoutApplicantRequest";

export interface QueryParams {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
  searchTerm: string;
  advanceSearch: IScoutApplicantRequest;
}
