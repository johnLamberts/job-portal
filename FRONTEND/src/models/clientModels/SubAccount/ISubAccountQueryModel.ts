import { IPaginatedQueryParams } from "../queryModel/IPaginatedQueryModel";

export interface ISubAccountQueryParams extends IPaginatedQueryParams {
  name: string;
}
