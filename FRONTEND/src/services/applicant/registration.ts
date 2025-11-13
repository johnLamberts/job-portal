import { ApplicantRegistrationData } from "@/models/applicantModels/registration";
import { applicantApi } from "../axiosInstance";

export const registerApplicant = async (
  data: ApplicantRegistrationData
): Promise<void> => {
  const result = await applicantApi.post("/api/Auth/register", data);
  console.log(result.data);
};
