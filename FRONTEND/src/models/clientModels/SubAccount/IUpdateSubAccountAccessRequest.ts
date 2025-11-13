export interface IUpdateSubAccountAccessRequest {
  subAccountId: number;
  updatedAccessList: IUpdatedPageAccessRequest[];
}

export interface IUpdatedPageAccessRequest {
  // pageIdToAssign: number;
  pageModuleName: string;
  pageAccess: boolean;
}
