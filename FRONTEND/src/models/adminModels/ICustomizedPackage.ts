export interface ICustomizedPackageTable {
  customizedPackageId: number;
  clientName: string;
  packageType: string;
  packageValidityInMonths: string;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  vat: number;
  packagePrice: number;
  amountWithVat: number;
  reflectToClient: number;
  startDate: Date;
  startTime: string;
  createDate: Date;
  schedulePlanToUpdate: Date;
  endDateTime: Date;
  membership: string | null;
  isProcessed: boolean;
}
export interface IGetClientDto {
  clientEmail: string;
  clientName: string;
  clientNameAndEmail: string;
  industry: string;
}

// export interface ICreateCustomizedPackage {
//   clientEmail: string; //email
//   packageValidityInMonths: string;
//   jobAdCredits: number;
//   videoAdCredits: number;
//   bannerAdCredits: number;
//   scoutEmailCredits: number;
//   vat: number;
//   packagePrice: number;
//   reflectToClient: boolean;
//   startDate?: string | undefined;
//   startTime?: string | undefined;
// }

export interface ICustomizedPackageHistory {
  customizedPackageId: number;
  clientName: string;
  packageType: string;
  packageValidityInMonths: string;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  vat: number;
  packagePrice: number;
  amountWithVat: number;
  reflectToClient: number;
  startDate: Date;
  startTime: string;
  createDate: Date;
  createId: string;
}

export interface ICreateCustomizedPackage {
  clientEmails: string[]; //email
  packageValidityInMonths: string;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  vat: number;
  packagePrice: number;
  amountWithVat: number;
  reflectToClient: boolean;

  startDate?: string | undefined;
  startTime?: string | undefined;

  endDate?: string | undefined;
  endTime?: string | undefined;
}

export interface IUpdateCustomizedPackage {
  customizedPackageId: number;
  clientName: string;
  packageType: string;
  packageValidityInMonths: string;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  vat: number;
  packagePrice: number;
  amountWithVat: number;
  reflectToClient: boolean;
  startDate?: string | undefined;
  startTime?: string | undefined;

  endDate?: string | undefined;
  endTime?: string | undefined;
  createDate: Date;
  createId: string;
}

export interface IFreeTrial {
  //amountWithVat: number;

  //customizedPackageId: number;
  //isFree: boolean;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  packageValidityInMonths: number;
  isVisible: boolean;
  isActivated: boolean;
}
