import {
  ApplicantProfileResponseDto,
  CreateUpdateApplicantSkillsRequest,
  ICreateApplicantExperience,
  UpdateApplicantEducationWithLicenseRequest,
  UpdatePhoneNumber,
} from "./applicantProfile";

export interface ICreateApplicantInfoRequest {
  applicantPersonalInfo?: ICreateApplicantPersonalInfoRequest;
  applicantLanguages?: ICreateApplicantLanguageRequest[];
  applicantEducationsWithLicensesAndCerts?: UpdateApplicantEducationWithLicenseRequest;

  applicantExperiences?: ICreateApplicantExperience[];
  applicantSkills?: CreateUpdateApplicantSkillsRequest[];
  applicantWorkPreferences?: ICreateApplicantWorkPreferenceRequest;
}

export interface ICreateApplicantPersonalInfoRequest {
  email?: string | null;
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
  updatedApplicantPhoneNumbers: UpdatePhoneNumber[];
}

export interface ICreateApplicantLanguageRequest {
  id?: number | null;
  order: number;
  languageName: string;
  speakingRating: number;
  listeningRating: number;
  writingRating: number;
  mainLangCertificateId?: number | null;
  subLangCertificateId?: number | null;
}

export interface IApplicantWorkPreferenceResponse {
  id: number;
  applicantInformation?: ApplicantProfileResponseDto;
  userName: string;
  preferredLocations: IApplicantPreferredLocationResponse[];
  preferredJobs: IApplicantPreferredJobResponse[];
  preferredIndustries: IApplicantPreferredIndustryResponse[];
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
  applicantInformation?: ApplicantProfileResponseDto;
  locationName: string;
}

export interface IApplicantPreferredJobResponse {
  id: number;
  applicantInformationId: number;
  applicantInformation?: ApplicantProfileResponseDto;
  jobName: string;
}

export interface IApplicantPreferredIndustryResponse {
  id: number;
  applicantInformationId: string;
  industryName: string;
}

export interface IApplicantPreferredEmploymentTypeResponse {
  id: number;
  applicantInformationId: number;
  applicantInformation?: ApplicantProfileResponseDto;
  employmentTypeId: number;
  employmentTypeName: string;
}

export interface ICreateApplicantWorkPreferenceRequest {
  id?: number | null;
  userName?: string | null;
  currentSalaryCurrency?: string;
  currentSalaryRangeFrom?: number;
  currentSalaryRangeTo?: number;
  currentSalaryType?: string;
  expectedSalaryCurrency: string;
  expectedSalaryRangeFrom: number;
  expectedSalaryRangeTo: number;
  expectedSalaryType: string;
  updatedApplicantPrefJobs: ICreateUpdateApplicantPrefJobs[];
  updatedApplicantPrefIndustries: ICreateUpdateApplicantPrefIndustry[];
  updatedApplicantPrefLocations: ICreateUpdateApplicantPrefLocations[];
  updatedApplicantPrefEmpTypes: ICreateUpdateApplicantPrefEmpTypes[];
  availabilityToStart?: string;
}

export interface ICreateUpdateApplicantPrefJobs {
  id?: number | null;
  jobName: string;
}

export interface ICreateUpdateApplicantPrefIndustry {
  id?: number | null;
  industryName: string;
}

export interface ICreateUpdateApplicantPrefLocations {
  id?: number | null;
  locationName: string;
}

export interface ICreateUpdateApplicantPrefEmpTypes {
  id?: number | null;
  employmentTypeId: number;
  employmentTypeName: string;
}
export interface IApplicantUpload {
  fileName: string;
  filePath: string;
  uploadDate: string;
}
