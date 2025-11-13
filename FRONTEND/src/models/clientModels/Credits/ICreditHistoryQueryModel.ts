import { IPaginatedQueryParams } from "../queryModel/IPaginatedQueryModel";

export interface ICreditHistoryQueryModel extends IPaginatedQueryParams {
  creditTypeUsed: string;
  purchasedUsed: string;
  consumedOn: string;
}
