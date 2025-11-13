export type ISecurityQuestion = {
  id: number;
  question: string;
};

export type IApplicantSecurityQuestion = {
  id: number;
  securityQuestionID: number;
  securityQuestion: ISecurityQuestion;
};
