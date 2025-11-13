// Response
export interface IMainAccountProfileResponse {
  companyId: string;
  companyName: string;
  companyForeignName: string | undefined;
  companyEmail: string;
  personInCharge: string | undefined;
  countryCode: string;
  phoneNumber: string;
  landline: string;
  companyAddress: string;
  companyForeignAddress: string | undefined;
  country: string;
  city: string;
  companyType: string;
  companySize: string;
  industry: string;
  companyDetails: string;
  companyLogoUrl: string;
  companyWebsite: string; //added jc 20250310
  companyBackgroundImgUrl: string;
  membershipLogoToShowcase: string | null;
  verificationStatus: boolean;
  membershipType: string | null;
  companyBanners: ICompanyBannersResponse[];
  companyPhotos: ICompanyPhotoResponse[];
  companyVideo: ICompanyVideoResponse;
  companyVideoAds: ICompanyVideoAdResponse[];
  dateVerified: string;
  dateRegistered: string;
}

interface ICompanyBannersResponse {
  companyId: string;
  bannerImageUrl: string;
}

export interface ICompanyPhotoResponse {
  id: number;
  companyId: string;
  companyPhotoUrl: string;
}

interface ICompanyVideoResponse {
  companyId: string;
  companyVideoUrl: string;
}

interface ICompanyVideoAdResponse {
  companyId: string;
  companyVideoAdUrl: string;
  videoID: number;
}

export interface ICompanyAboutResponse {
  companyAbout: string;
}

export interface IContactDetailsResponse {
  companyEmail: string;
  companyPhoneNumber: ICreateUpdatePhoneNumberRequest;
  landline: string;
  companyAddress: string;
  country: string;
  industry: string;
  companySize: string;
}

// Request
export interface ICreateUpdateContactDetailRequest {
  companyPhoneNumber: ICreateUpdatePhoneNumberRequest;
  companyAddress: string;
  landline: string;
  industry: string;
  companySize: string;
}

export interface ICreateUpdatePhoneNumberRequest {
  countryCode: string;
  phoneNumber: string;
}

export interface IUpdateCompanyAboutUsRequest {
  companyAboutUsContent: string;
}

export interface IDeleteCompanyPhotoRequest {
  photoIdToDelete: number;
}
