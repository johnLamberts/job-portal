import { adminApi } from "../axiosInstance";


export const logoutAdmin = async (
): Promise<void> => {
  const result = await adminApi.post("/api/auth/logout");
  console.log(result.data);
};
