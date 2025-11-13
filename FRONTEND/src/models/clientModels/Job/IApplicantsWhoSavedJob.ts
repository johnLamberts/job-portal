export interface IApplicantWhoSavedJob {
  savedJobId: number;
  candidateInformation: ICandidateInformation;
  languages: string[];
  workExperiences: string[];
  skills: string[];
}

interface ICandidateInformation {
  applicantId: string;
  nationality: string;
  country: string;
  gender: string;
  currentSalaryCurrency?: string;
  currentSalaryRangeFrom?: number;
  currentSalaryRangeTo?: number;
  expectedSalaryCurrency: string;
  expectedSalaryRangeTo: number;
  expectedSalaryRangeFrom: number;
}
