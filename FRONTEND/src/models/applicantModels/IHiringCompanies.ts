export interface IHiringCompaniesResponse {
  companyId: string;
  companyName: string;
  companyEmail?: string;
  phoneNumber?: string;
  landline?: string;
  companyAddress?: string;
  country?: string;
  companyType?: string;
  membershipType?: string;
  companySize?: string;
  industry?: string;
  companyDetails?: string;
  companyWebsite?: string;
  companyLogoUrl?: string;
  companyBackgroundImg?: string;
  verificationStatus?: boolean;
  companyBanners: ICompanyBanner[];
  companyPhotos: ICompanyPhoto[];
  companyVideo: ICompanyVideo;
  companyVideoAds: ICompanyVideoAd[];
  dateVerified: string;
  companyForeignAddress?: string;
  companyForeignName?:string;
}

export interface ICompanyBanner {
  id: number;
  companyId: string;
  bannerImageUrl: string;
  bannerName: string;
  isSuspended: boolean;
}

export interface ICompanyPhoto {
  id: number;
  companyId: string;
  companyPhotoUrl: string;
}

export interface ICompanyVideo {
  id: number;
  companyId: string;
  companyVideoUrl: string;
}

interface ICompanyVideoAd {
  id: number;
  companyId: string;
  companyVideoAdUrl: string;
  isSuspended: boolean;
}
