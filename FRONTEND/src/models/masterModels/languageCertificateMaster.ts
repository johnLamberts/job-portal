export interface LanguageCertificate {
  id: number;
  mainLanguageCertCategoryName: string;
  subLanguageCertCategories: SubLanguageCertificate[];
}

export interface SubLanguageCertificate {
  id: number;
  mainLanguageCertCategoryId: number;
  name: string;
}
