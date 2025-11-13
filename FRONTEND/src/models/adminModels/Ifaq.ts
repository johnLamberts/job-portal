export interface Faq {
  id: number;
  question: string;
  answer: string;
  categoryID: number;
  targetUser: string;
}

export interface FaqCategory {
  categoryID: number;
  categoryName: string;
  targetUser: string; // "Applicant" | "Client"
}

export interface IFaqCategory {
  categoryName: string;
  targetUser: string;
}

export interface ICreateFaqRequest {
  targetUser: string;
  categoryName: string;
  question: string;
  answer: string;
}

export interface RequestFAQsCateg {
  categoryID: number;
  categoryName: string;
}
