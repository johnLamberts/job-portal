import { adminApi } from "../../axiosInstance";
import { IUpdateAdmin, RegisterAdmin } from "@/models/adminModels/registration";
import { Position } from "@/models/adminModels/positionmaster";

export const registerAdmin = async (data: RegisterAdmin): Promise<void> => {
  const result = await adminApi.post("/api/usermaster/insert", data);
  return result.data;
};

export const requestPositionMaster = async (): Promise<Position[]> => {
  const result = await adminApi.get<Position[]>(
    "/api/positionmaster/api/get-all-positions"
  );
  return result.data;
};

export const updateAdmin = async (
  data: IUpdateAdmin,
  userId: string | null
) => {
  console.log(data, "To be updated");
  const result = await adminApi.put(
    `/api/usermaster/update/user/${userId}`,
    data
  );
  return result.data;
};

export const getUserById = async (userId: string | null) => {
  const result = await adminApi.get<IUpdateAdmin>(
    `/api/usermaster/get-details/user/${userId}`
  );
  return result.data;
};
