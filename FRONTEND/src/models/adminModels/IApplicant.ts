//table
export interface IApplicant {
  appUserId: string;
  applicantId: string;
  firstName: string;
  middleName: string | null;
  createDate: string;
  lastName: string;
  applicantLanguages: IApplicantLanguage[];
  applicantPhoneNumbers: IApplicantPhoneNumber[];
}
//details
export interface IApplicantProfile {
  appUserId: string;
  email: string;
  userName: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  nickname: string | null;
  foreignName: string | null;
  gender: number;
  avatarFilePath?: string;
  birthdate: string;
  maritalStatus: number;
  nationality: string;
  country: string;
  city: string;
  currentAddress: string;
  foreignCurrentAddress?: string;
  photoId: string | null;
  myStrongPoint: string | null;
  createDate: Date;
  applicantLanguages: IApplicantLanguageResponseDto[] | null;
  applicantPhoneNumbers: IApplicantPhoneNumberResponseDto[] | null;
  applicantExperiences: IApplicantExperienceResponseDto[] | null;
  applicantEducations: IApplicantEducationResponseDto[] | null;
  applicantLicenses: IApplicantLicenseResponseDto[] | null;
  applicantCertificates: IApplicantCertificateResponseDto[] | null;
  applicantSkills: IApplicantSkillsResponseDto[] | null;
  applicantUploads: IApplicantUploadResponseDto[] | null;
  applicantPreferredLocations: IApplicantPreferredLocationResponse[];
  applicantPreferredJobs: IApplicantPreferredJobResponse[] | null;
  applicantPreferredEmploymentTypes:
    | IApplicantPreferredEmploymentTypeResponse[]
    | null;
  applicantPreferredWorks: IApplicantWorkPreferenceResponse[] | null;
  applicantWorkPreference: IApplicantWorkPreferenceResponse[] | null;
}

// export interface IApplicantPersonalInfo {
//     appUserId: string;
//     email: string;
//     userName: string;
//     firstName: string;
//     middleName?: string | null;
//     lastName: string;
//     suffix: string | null;
//     nickName?: string | null;
//     foreignName?: string | null;
//     gender: string;
//     birthDate: string;
//     maritalStatus: string;
//     nationality: string;
//     country: string;
//     currentAddress: string;
//     photoId: string | null;
//     applicantPhoneNumbers: UpdatePhoneNumber[];
// }

export interface IApplicantLanguageResponseDto {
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

export interface IApplicantPhoneNumberResponseDto {
  id?: number | null;
  applicantInformationId: string;
  countryCode: string;
  phoneNumber: string;
}

export interface UpdatePhoneNumber {
  id?: number | null;
  countryCode: string;
  phoneNumber: string | null;
}

export interface IApplicantExperienceResponseDto {
  id?: number;
  applicantInformationId: string;
  isStillInRole?: boolean;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description: string;
  start: Date;
  end: Date;
}

export interface UpdateApplicantExperience {
  id?: number;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description: string;
  start: string;
  end: string;
}

export interface ICreateApplicantExperience {
  id?: number;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description: string;
  start: string;
  end: string;
}

export interface IApplicantEducationResponseDto {
  id?: number;
  highestEducId: number;
  course?: string;
  major?: string;
  university?: string;
  level?: string;
  status?: string;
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
  dateFrom?: string;
  dateUntil?: string;
}

export interface ApplicantEducationWithLicenseAndCertificate {
  applicantEducations: IApplicantEducationResponseDto[];
  applicantLicenses: IApplicantLicenseResponseDto[];
  applicantCertificates: IApplicantCertificateResponseDto[];
}

export interface UpdateApplicantEducationWithLicenseRequest {
  updatedApplicantEducations: CreateUpdateApplicantEducationRequest[];
  updatedLicenses: CreateUpdateApplicantLicenseRequest[];
  updatedCertificates: CreateUpdateApplicantCertificateRequest[];
}

export interface IApplicantLicenseResponseDto {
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

export interface IApplicantCertificateResponseDto {
  id: number;
  applicantInformationId: string;
  certificateId?: number | null;
  certificateName?: string;
  otherCertificateName?: string;
}

export interface CreateUpdateApplicantCertificateRequest {
  id?: number | null;
  certificateId?: number | null;
  otherCertificate?: string;
}

export interface IApplicantSkillsResponseDto {
  id: number;
  applicantInformationId: string;
  mainSkillCategoryId?: number;
  mainSkillCategoryName?: string;
  subSkillId?: number;
  subSkillName?: string;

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
  subSkillCategoryId: number;
  name?: string;
}

export interface IApplicantUploadResponseDto {
  id: number;
  applicantInformationId: string;
  userName: string;
  fileName: string;
  fileTypeId: number;
  filePath: string;
}

export interface m_EducationalAttainment {
  id: number;
  name: string;
}

export interface IApplicantLanguage {
  languageName: string;
}

export interface IApplicantPhoneNumber {
  phoneNumber: string;
}

export interface IApplicantWorkPreferenceResponse {
  id: number;
  applicantInformation?: string;
  userName: string;
  preferredLocations: IApplicantPreferredLocationResponse[];
  preferredJobs: IApplicantPreferredJobResponse[];
  preferredEmploymentTypes: IApplicantPreferredEmploymentTypeResponse[];
  currentSalaryCurrency: string;
  currentSalaryRangeFrom: number;
  currentSalaryRangeTo: number;
  currentSalaryType: string;
  expectedSalaryCurrency: string;
  expectedSalaryRangeFrom: number;
  expectedSalaryRangeTo: number;
  expectedSalaryType: string;
  availabilityToStart?: string;
}

export interface IApplicantPreferredLocationResponse {
  id: number;
  applicantInformationId: number;
  applicantInformation?: IApplicantProfile;
  locationName: string;
}

export interface IApplicantPreferredJobResponse {
  id: number;
  applicantInformationId: number;
  applicantInformation?: IApplicantProfile;
  jobName: string;
}

export interface IApplicantPreferredEmploymentTypeResponse {
  id: number;
  applicantInformationId: number;
  applicantInformation?: IApplicantProfile;
  employmentTypeId: number;
  employmentTypeName: string;
}
export interface IApplicantPreferredJobResponse {
  id: number;
  applicantInformationId: number;
  applicantInformation?: IApplicantProfile;
  jobName: string;
}
export interface IApplicantAdvanceSearch {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  foreignName?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  phoneNumber?: string;
  email?: string;
  country?: string;
  industry?: string;
  license?: number; // ✅ match type to C#
  skill?: number[];
  profCertificate?: number;
  prefJob?: number; // ✅ match type to C#
  gender?: string;
  nationality?: string;
  ageFrom?: number;
  ageTo?: number;
  currentLocation?: string;
  lastLogin?: string;
  languages?: string[];
  mainCategory?: string;
  certificate?: string;
  major?: string;
  course?: string;
  maritalStatus?: string;
  jobExperience?: string;
  employmentType?: string;
  prefLocation?: string;
  currentCurrency?: string;
  currentSalaryType?: string;
  currentSalaryFrom?: number;
  currentSalaryTo?: number;
  expectedCurrency?: string;
  expectedSalaryType?: string;
  expectedSalaryFrom?: number;
  expectedSalaryTo?: number;
}

export interface IApplicantCount {
  verified: number;
  unverified: number;
}

export interface IApplicantEmail {
  appUserId: string;
  applicantId: string;
  email: string;
  userName: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  language: string;
  dateRegistered: string;
}
