import { IApplicantWorkPreferenceResponse } from "./IApplicantInformation";

// ApplicantProfile.ts
export interface ApplicantProfileResponseDto {
  appUserId: string;
  email: string;
  userName: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  nickname: string | null;
  foreignName: string | null;
  avatarFilePath?: string;
  gender: number;
  birthdate: string;
  maritalStatus: number;
  nationality: string;
  country: string;
  city: string;
  currentAddress: string;
  foreignCurrentAddress?: string;
  photoId: string | null;
  myStrongPoint: string | null;
  applicantLanguages: ApplicantLanguageResponseDto[];
  applicantPhoneNumbers: ApplicantPhoneNumberResponseDto[];
  applicantExperiences: ApplicantExperienceResponseDto[];
  applicantEducations: ApplicantEducationResponseDto[];
  applicantLicenses: ApplicantLicenseResponseDto[];
  applicantCertificates: ApplicantCertificateResponseDto[];
  applicantSkills: ApplicantSkillsResponseDto[];
  applicantUploads: ApplicantUploadResponseDto[];
  applicantWorkPreference?: IApplicantWorkPreferenceResponse;
}

export interface IAvatarResponse {
  avatarFileUrl?: string;
}

export interface UpdateMyStrongPointRequest {
  description: string;
}

export interface MyStrongPointResponse {
  description: string;
}

export interface ApplicantPersonalInfo {
  appUserId: string;
  email: string;
  userName: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  suffix: string | null;
  nickName?: string | null;
  foreignName?: string | null;
  avatarFilePath?: string;
  gender: string;
  birthDate: string;
  maritalStatus: string;
  nationality: string;
  country: string;
  currentAddress: string;
  foreignCurrentAddress?: string;
  photoId: string | null;
  applicantPhoneNumbers: UpdatePhoneNumber[];
}

export interface UpdateApplicantPersonalInfoRequest {
  firstName: string;
  middleName?: string | null;
  lastName: string;
  nickname?: string | null;
  foreignName?: string | null;
  gender: string;
  birthDate: string;
  maritalStatus: string;
  nationality: string;
  country: string;
  city: string;
  currentAddress: string;
  foreignCurrentAddress?: string;
  firstSecurityQuestionId?: number;
  firstSecurityQuestionAnswer?: string;
  secondSecurityQuestionId?: number;
  secondSecurityQuestionAnswer?: string;
  updatedApplicantPhoneNumbers: UpdatePhoneNumber[];
}

export interface ApplicantLanguageResponseDto {
  id: number;
  order: number;
  applicantInformationId: string;
  languageName: string;
  speakingRating: number;
  listeningRating: number;
  writingRating: number;
  mainLangCertificateId: number | null;
  mainLangCertificateName: string | null;
  subLangCertificateId: number | null;
  subLangCertificateName: string | null;
}

export interface UpdateApplicantLanguageRequest {
  id?: number | null;
  order: number;
  languageName: string;
  speakingRating: number;
  listeningRating: number;
  writingRating: number;
  mainLangCertificateId?: number | null;
  subLangCertificateId?: number | null;
}

export interface ApplicantPhoneNumberResponseDto {
  id?: number | null;
  applicantInformationId: string;
  countryCode: string;
  phoneNumber: string;
}

export interface UpdatePhoneNumber {
  id?: number | null;
  countryCode: string;
  phoneNumber: string;
}

export interface ApplicantExperienceResponseDto {
  id?: number;
  applicantInformationId: string;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description: string;
  start: Date;
  end?: Date;
  isStillInRole: boolean;
}

export interface UpdateApplicantExperience {
  id?: number;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description?: string;
  start: Date;
  end?: Date;
  isStillInRole: boolean;
}

export interface ICreateApplicantExperience {
  id?: number;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description?: string;
  start: string;
  end?: string;
  isStillInRole: boolean;
}

export interface ApplicantEducationResponseDto {
  id?: number;
  highestEducId: number;
  course?: string;
  major?: string;
  university: string;
  level?: string;
  status: string;
  highestYearLevel?: string;
  dateFrom?: string;
  dateUntil?: string;
}

export interface CreateUpdateApplicantEducationRequest {
  id?: number;
  highestEducId: number;
  course?: string;
  major?: string;
  university?: string;
  level?: string;
  status?: string;
  highestYearLevel?: string;
  dateFrom?: Date;
  dateUntil?: Date;
}

export interface ApplicantEducationWithLicenseAndCertificate {
  applicantEducations: ApplicantEducationResponseDto[];
  applicantLicenses: ApplicantLicenseResponseDto[];
  applicantCertificates: ApplicantCertificateResponseDto[];
}

export interface UpdateApplicantEducationWithLicenseRequest {
  updatedApplicantEducations: CreateUpdateApplicantEducationRequest[];
  updatedLicenses: CreateUpdateApplicantLicenseRequest[];
  updatedCertificates: CreateUpdateApplicantCertificateRequest[];
}

export interface ApplicantLicenseResponseDto {
  id?: number | null;
  licenseId?: number | null;
  licenseName?: string;
  otherLicense?: string;
}

export interface CreateUpdateApplicantLicenseRequest {
  id?: number | null;
  licenseId?: number | null;
  otherLicense?: string;
}

export interface ApplicantCertificateResponseDto {
  id: number;
  applicantInformationId: string;
  certificateId?: number | null;
  certificateName?: string | null;
  otherCertificateName?: string | null;
}

export interface CreateUpdateApplicantCertificateRequest {
  id?: number | null;
  certificateId?: number | null;
  otherCertificate?: string;
}

export interface ApplicantSkillsResponseDto {
  id: number;
  applicantInformationId: string;
  mainSkillCategoryId?: number;
  mainSkillCategoryName?: string;
  other?: string;
  // subSkillId?: number;
  // subSkillName?: string;

  // skills: string[];
}

export interface Skill {
  id: number;
  name: string;
  m_MainSkillCategoryId: number;
}

export interface CreateUpdateApplicantSkillsRequest {
  id?: number | undefined;
  mainCategoryId: number;
  other?: string;
}

export interface ApplicantUploadResponseDto {
  id: number;
  applicantInformationId: string;
  userName: string;
  fileName: string;
  fileTypeId: number;
  filePath: string;
  updateDate?: string;
}

export interface m_EducationalAttainment {
  id: number;
  name: string;
}

//settings
export interface ApplicantSettingsResponseDto {
  email: string;
}
export interface ApplicantSettingsRequest {
  oldPassword: string;
  newPassword: string;
}
