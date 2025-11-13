import { IBlog } from "@/models/adminModels/IBlog";
import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";

export const getBlogList = async (queryParams: QueryParams) => {
  const { data } = await adminApi.post<PaginatedResponse<IBlog>>(
    "api/blog/list",
    queryParams
  );
  return data;
};

export const deleteArticle = async (id: number): Promise<void> => {
  console.log(id);
  const response = await adminApi.post(`/api/blog/delete/${id}`);
  return response.data;
};

export const updateArticleFeatured = async (id: number): Promise<void> => {
  console.log(id);
  const response = await adminApi.post(`/api/blog/featured/${id}`);
  return response.data;
};

export const hideArticle = async (id: number): Promise<void> => {
  console.log(id);
  const response = await adminApi.post(`/api/blog/unlisted/${id}`);
  return response.data;
};

export const retrieveArticleContent = async (id: number): Promise<any> => {
  const response = await adminApi.post(`/api/blog/rawdata/${id}`);
  return response.data;
};

export const updateArticleContent = async (
  formData: FormData
): Promise<any> => {
  const response = await adminApi.post("/api/blog/update", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};
