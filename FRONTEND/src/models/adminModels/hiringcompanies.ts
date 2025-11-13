export interface HiringCompaniesModel {
  appUserId: string;
  companyId: string;
  companyName: string;
  country: string;
  phoneNumber: string;
  companyEmail: string;
  industry: string;
  personInCharge: string;
  dateVerified: string;
  status: string;
  dateRegistered: string;
  verifiedStatus: string;
  availedPackages: IGroupedAvailedPackage[];
  isSuspended: boolean;
}

export interface ResponseAvailedPackageType {
  creditType: string;
  packageType: string;
  totalAdCredits: number;
  consumedAdCredits: number;
  remainingAdCredits: number;
  startDate: string;
  endDate: string;
  status: string;
}

export interface IGroupedAvailedPackage {
  creditType: string;
  packages: ResponseAvailedPackageType[];
}

export interface ResponseCreditDto {
  totalCredits: number;
  dateAvailed: string; // Or use Date if you handle the conversion on the frontend
  expirationDate: string; // Or use Date if you handle the conversion on the frontend
  consumedCredits: number;
  remainingCredits: number;
  status: string;
}
export interface FlattenedRow {
  featureType: string;
  packageType: string;
  totalCredits: number;
  dateAvailed: string;
  expirationDate: string;
  consumedCredits: number;
  remainingCredits: number;
  status: string;
  rowSpan?: number;
}

export interface IEmail {
  to: string[];
  clientDetails?: IClientDetailsForEmail[];
  subject: string;
  body: string;
  attachments?: File[];
}

export interface IClientDetailsForEmail {
  companyEmail: string;
  companyName: string;
}

export interface RTUpdateSuspension {
  ClientId: string;
  refreshToken: string;
  IsSuspended: string;
}
