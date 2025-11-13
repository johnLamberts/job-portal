import {
  IFaqCategory,
  ICreateFaqRequest,
  Faq,
  RequestFAQsCateg,
} from "@/models/adminModels/Ifaq";
import { adminApi } from "@/services/axiosInstance";

export const insertFaqDialog = async (
  data: ICreateFaqRequest
): Promise<void> => {
  const result = await adminApi.post("/api/faqs/insert_faqs_item", data);
  console.log(result.data);
};

export const insertFaqCategory = async (data: IFaqCategory): Promise<void> => {
  const result = await adminApi.post("/api/faqs/insert_faqs_category", data);
  console.log(result.data);
};

export const updateFaqItem = async (payload: {
  id: number;
  question: string;
  answer: string;
}) => {
  const response = await adminApi.put<Faq>(
    "/api/faqs/update_faqs_item",
    payload
  );
  return response.data;
};

export const updateCategItem = async (payload: {
  categoryID: number;
  categoryName: string;
}) => {
  console.log(payload, "Payloadddddddd");
  const response = await adminApi.put<RequestFAQsCateg>(
    "/api/faqs/update_Categs_item",
    payload
  );
  return response.data;
};

export async function getAllFaqCategroryData(searchTerm: string) {
  const response = await adminApi.get(`/api/faqs/get_faqCategory_list`, {
    params: { search: searchTerm || "" },
  });
  return response.data;
}

export async function getSelectCategroryData() {
  const response = await adminApi.get(`/api/faqs/get_selectCategory_list`);
  return response.data;
}

export async function getAllFaqsData(searchTerm: string) {
  const response = await adminApi.get(`/api/faqs/get_faqs_list`, {
    params: { search: searchTerm || "" },
  });
  return response.data;
}

export const getSearchQuestion = async (question: string): Promise<Faq[]> => {
  console.log("question : ", question);
  const response = await adminApi.get<Faq[]>(
    `/api/faqs/search-question/${question}`
  );

  console.log(response.data, "Data search result");
  return response.data;
};

export const deleteFaqs = async (id: number): Promise<void> => {
  console.log("FaqsID", id);
  const response = await adminApi.delete(`/api/faqs/delete_faqs_item/${id}`);
  return response.data;
};

export const deleteCategory = async (id: number): Promise<void> => {
  console.log("CategoryID", id);
  const response = await adminApi.delete(`/api/faqs/delete_category/${id}`);
  return response.data;
};
