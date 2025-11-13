import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { adminApi } from "../axiosInstance";
import { IArticle } from "@/models/applicantModels/IBlog";
import {
  ICategoryCount,
  IMonthlyCount,
  SearchArticleType,
} from "@/models/adminModels/IBlog";

// Fetch All Blogs
export const getAllBlogs = async ({
  page,
  pageSize,
  search,
  searchType,
}: {
  page: number;
  pageSize: number;
  search: string;
  searchType: SearchArticleType;
}) => {
  const response = await adminApi.get<IPaginatedResponse<IArticle>>(
    "/api/blog?" +
      new URLSearchParams({
        pageCursor: page.toString(),
        pageSize: pageSize.toString(),
        search,
        searchType,
      }),
  );
  return response.data;
};

// Fetch Featured Blog
export const getFeaturedBlog = async () => {
  const response = await adminApi.get<IArticle>("/api/blog/featured");
  return response.data;
};

// Fetch Category Count
export const getCategories = async (country?: string) => {
  const response = await adminApi.get<Array<ICategoryCount>>(
    "/api/blog/categories?" + (country ? new URLSearchParams({ country }) : ""),
  );
  return response.data;
};

// Fetch Monthly Article Count
export const getMonthlyArticleCount = async (country?: string) => {
  const response = await adminApi.get<Array<IMonthlyCount>>(
    "/api/blog/monthlyArticles?" +
      new URLSearchParams({ country: country ?? "" }),
  );
  return response.data;
};

// Fetch Blog by id
export const getBlogById = async (id: number) => {
  const response = await adminApi.get<IArticle>("/api/blog/" + id);
  return response.data;
};

// Fetch Related Articles
export const getRelatedArticles = async (id: number) => {
  const response = await adminApi.get<Array<IArticle>>(
    "/api/blog/relatedArticles?" +
      new URLSearchParams({ articleId: id.toString() }),
  );
  return response.data;
};

// Fetch Related Articles
export const getTrendingArticles = async (country?: string) => {
  const response = await adminApi.get<Array<IArticle>>(
    "/api/blog/trending-articles?" +
      new URLSearchParams({ country: country ?? "" }),
  );
  return response.data;
};

// Increment the view count of an article
export const incrementArticleViewCount = async (id: number) => {
  await adminApi.post(`/api/blog/increment-viewcount/${id}`);
};
