import { adminApi } from "@/services/axiosInstance"

export const getClientUsers = async (searchTerm: string) => {
  const response = await adminApi.get(`/api/messages/${searchTerm}`);
  return response.data;
};