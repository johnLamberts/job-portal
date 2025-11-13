export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface ActionProviderType {
  handleCategory: (category: string) => void;
  handleDefault: () => void;
}
