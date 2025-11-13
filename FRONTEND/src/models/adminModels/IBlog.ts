export interface IBlog {
  id: number;
  title: string;
  location: string;
  category: string;
  tags: string;
  minutesRead: string;
  authorName: string;
  authorDetails: string;
  isFeatured: boolean;
  isListed: boolean;
  isDeleted: string;
  createdDate: string;
  updatedDate: string;
}

export type blogPageRouteParams = {
  country: string;
  articleId: string;
  category: string;
  searchVal: string;
};

export type SearchArticleType =
  | "all"
  | "category"
  | "country"
  | "tag"
  | "author"
  | "month";

export type ICategoryCount = {
  categoryName: string;
  country?: string;
  count: number;
};

export type IMonthlyCount = {
  month: number;
  count: number;
};
