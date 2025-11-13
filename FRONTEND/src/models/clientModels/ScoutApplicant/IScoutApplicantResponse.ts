export interface IScoutApplicant {
  appUserId: string;
  email: string;
  gender: string;
  nationality: string;
  country: string;
  aboutMe: string | null;
  currentAddress: string;
  avatarFilePath: string;
  applicantLanguages: IApplicantLanguageResponseDto[] | null;
  applicantExperiences: IApplicantExperienceResponseDto[] | null;
  applicantEducations: IApplicantEducationResponseDto[] | null;
  applicantSkills: IApplicantSkillsResponseDto[] | null;
  applicantUploads: IApplicantUploadResponseDto[];
}
export interface IApplicantExperienceResponseDto {
  id?: number;
  applicantInformationId: string;
  companyName: string;
  position: string;
  industry: string;
  location: string;
  description: string;
  start: Date;
  end: Date;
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
export interface IApplicantSkillsResponseDto {
  id: number;
  applicantInformationId: string;
  mainSkillCategoryId?: number;
  mainSkillCategoryName?: string;
  subSkillId?: number;
  subSkillName?: string;
  other?: string;

  // skills: string[];
}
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

export interface IApplicantUploadResponseDto {
  id: number;
  applicantInformationId: string;
  userName: string;
  fileName: string;
  fileTypeId: number;
  filePath: string;
}
