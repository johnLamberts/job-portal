import { ApplicantRegistrationData } from "@/models/applicantModels/registration";
import { adminApi, applicantApi } from "../axiosInstance";
import { RegisterAdmin } from "@/models/adminModels/registration";
import { LoginAdmin } from "@/models/adminModels/login";

export const loginAdmin = async (
  data: LoginAdmin
): Promise<void> => {
  const result = await adminApi.post("/api/auth/login", data);
  console.log(result.data);
};
