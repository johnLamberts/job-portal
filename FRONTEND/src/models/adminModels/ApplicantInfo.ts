export interface UserInfo {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}

export interface Language {
  order: "first" | "second" | "third";
  name: string;
  speakingFluency: string;
  listeningFluency: string;
  writingFluency: string;
  uploadedLanguageCerficate: string;
}

export interface Applicant {
  id: number;
  appUserInfo: UserInfo;
  age: number;
  nationality: string;
  maritalStatus: string;
  currentLocation: string;
  country: string;
  gender: string;
  languages: Language[];
  degree: string;
  course: string;
  industry: string;
  jobExperience: JobExperience[];
  employmentType: string;
  licenses: string[];
  certificates: string[];
  skills: string[];
  preferredJobs: string[];
  preferredLocation: string[];
  currentSalary: string; // Range
  ExpectedSalary: string; // Range
  dateRegistered: string;
}

export interface JobExperience {
  jobTitle: string;
  summary: string;
  startDate: string;
  endDate: string;
}
