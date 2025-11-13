import { IGroupedAvailedPackage } from "./hiringcompanies";

export interface RecruimentFirmsModel {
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
}
