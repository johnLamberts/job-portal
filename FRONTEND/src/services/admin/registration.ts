import { ApplicantRegistrationData } from "@/models/applicantModels/registration";
import { adminApi, applicantApi } from "../axiosInstance";
import { RegisterAdmin } from "@/models/adminModels/registration";

export const registerAdmin = async (
  data: RegisterAdmin
): Promise<void> => {
  const result = await adminApi.post("/api/usermaster/insert", data);
  console.log(result.data);
};
