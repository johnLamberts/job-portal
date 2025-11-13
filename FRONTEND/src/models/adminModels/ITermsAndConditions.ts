export interface ITermsAndConditionsRequest {
  title: string;
  type: "Applicant" | "Client" | "Website";
  content: string;
  pageModule: string;
  language: string;
}
//table
export interface ITermsAndConditions {
  id: number;
  language: string;
  pageModule: string;
  title: string;
  type: "Applicant" | "Client" | "Website";
  content: string;
  createdDate: Date;
  createdId: string;
  updatedDate: Date | null;
  updatedId: string | null;
}
//by id

export interface ITermsAndConditionsViewById {
  title: string;
  content: string;
}

export interface ITermsAndConditionsById {
  language: string;
  title: string;
  type: "Applicant" | "Client" | "Website";
  content: string;
  pageModule: string;
}
export interface ITermsAndConditionByModuleName {
  pageModule: string;
  title: string;
  content: string;
  language: string;
}
