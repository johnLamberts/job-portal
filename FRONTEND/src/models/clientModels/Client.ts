export interface ClientRegistrationData {
  companyName: string;
  companyForeignName: string;
  industry: string;
  companyType: string;
  country: string;
  companyEmail: string;
  password: string;
  confirmPassword: string;
  personInCharge: string;
  countryCode: string;
  phoneNumber: string;
  howDoTheyKnowAboutBJP: string | undefined;
  companyDetails: string | undefined;
  companySize: string;
  companyAddress: string;
  companyForeignAddress: string;
  landline: string;
  companyWebsite: string | undefined;
  uploadedProfileLogo?: File | undefined;
  uploadedCoverPhoto?: File | undefined;
  uploadedTinFile?: File | undefined;
  uploadedBusinessPermitFile?: File | undefined;
  uploadedPoeaFile?: File | undefined;
}

export interface ClientLoginInfo {
  // username: string;
  companyEmailOrUsername: string;
  password: string;
}

export interface PhoneNumber {
  countryCode: string;
  phoneNumber: string;
}

export interface UserInfo {
  representative: string;
  email: string;
  roleId: number;
  phoneNumber: string;
}

export interface ICreateCompanyProfile {
  companyName: string;
  industry: string;
  companyType: string;
  country: string;
  companyEmail: string;
  companyDetails: string | undefined;
  companySize: string;
  companyAddress: string;
  landline: string;
  companyWebsite?: string | undefined;
  uploadedLogoFile?: File | undefined;
  uploadedTinFile?: File | undefined;
  uploadedBusinessPermitFile?: File | undefined;
  uploadedPoeaFile?: File | undefined;
}

//ADDED BY RED 12/14/24
export interface ClientProfile {
  companyName: string;
  industry: string;
  country: string;
  companyType: string;
  companyEmail: string;
  logoFilePath?: File | undefined;
  businessPermitFilePath?: File | undefined;
  birFilePath?: File | undefined;
  poeaFilePath?: File | undefined;
  companyDetails: string | undefined;
  companySize: string;
  companyAddress: string;
  landline: string;
  companyWebsite?: string | undefined;
}
export interface ClientFiles {
  logoFilePath?: File | undefined;
  businessPermitFilePath?: File | undefined;
  birFilePath?: File | undefined;
  poeaFilePath?: File | undefined;
}

export interface Client {
  id: number;
  appUserInfo: UserInfo;
  companyName: string;
  industry: string;
  address: string;
  country: string;
  freeTrial: "Expired" | "Not Availed" | "Active";
  package: "Basic" | "Standard" | "Premium" | "Not Availed";
  packageValidity:
    | "1 month"
    | "3 months"
    | "6 months"
    | "12 months"
    | "Not Availed";
  dateAvailed: string;
  dateExpired: string;
  isVerified: boolean;
  status: "active" | "expired";
}
export interface PhoneNumber {
  countryCode: string;
  phoneNumber: string;
}
export interface PlanType {
  id: number;
  name: string;
}

export interface PaymentType {
  id: number;
  name: string;
}
