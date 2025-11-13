export interface IPackagePriceMasterDto {
  packageValidityInMonths: string;
  packages: IPackage[];
}

export interface IPackage {
  packagePriceId?: number;
  noOfMonthValidity: number;
  packageType: string;
  packagePrice: number;
  jobAdCredits: number;
  videoAdCredits: number;
  bannerAdCredits: number;
  scoutEmailCredits: number;
  sellingPoints: string[];
  vat: number;
  reflectToClient: boolean;
  startDate: string | undefined;
  startTime: string | undefined;
}

export interface INewPackagePrice {
  newPackageType: string;
  newPackagePrice: number;
  newJobAdCredits: number;
  newVideoAdCredits: number;
  newBannerAdCredits: number;
  newScoutEmailCredits: number;
  newVat: number;
  newSellingPoints: string[];
  newReflectToClient: boolean;
  newDate: string | undefined;
  newTime: string | undefined;
}

export interface IOldPackagePrice {
  oldPackageType: string;
  oldPackagePrice: number;
  oldJobAdCredits: number;
  oldVideoAdCredits: number;
  oldBannerAdCredits: number;
  oldScoutEmailCredits: number;
  oldVat: number;
  oldSellingPoints: string[];
  oldReflectToClient: boolean;
  oldDate: string | undefined;
  oldTime: string | undefined;
}

export interface IPackagePriceHistory {
  RevisionCode: string;
  PackageType: string;
  ContentModified: string;
  PackagePriceId: string;
  UpdateBy: string;
  UpdateDate: Date;
  IsDeleted: boolean;
}
