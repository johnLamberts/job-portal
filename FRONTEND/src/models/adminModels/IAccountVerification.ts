import { StringHeaderIdentifier } from "@tanstack/react-table";

export interface IAccountVerification {
  clientId: string;
  companyId?: StringHeaderIdentifier;
  dateRegistered: string;
  companyType: string;
  CompanyName: string;
  PersonInCharge: string;
  CompanyEmail: string;
  CompanyPhone: string;
  verifiedStatus: string;
  lastUpdateDate?: Date;
  biR2303?: DocumentStatusEnum;
  poea?: DocumentStatusEnum;
  bp?: DocumentStatusEnum;
  hasFile_BIR2303: boolean;
  hasFile_POEA: boolean;
  hasFile_BP: boolean;
  country: string;
}

export interface IClientInfo {
  companyName: string;
  industry: string;
  country: string;
  verifiedStatus: number;
  personInCharge: string;
  companyEmail: string;
  phoneNumber: string;
  clientUploads: IClientUpload[];
}

export interface IClientUpload {
  id: number;
  filePath: string;
  fileName: string;
  fileType: string;
  documentStatus: number;
}

export interface IRequestUpdateDocumentStatus {
  id: number;
  documentStatus: number;
  clientId: string;
}
export enum DocumentStatusEnum {
  ToReview = 0,
  Rejected = 1,
  Accepted = 2,
}
