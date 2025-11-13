import {
  ApplicantRegisterResponseDto,
  ApplicantRegistrationData,
} from "@/models/applicantModels/applicantRegistration";
import { applicantApi } from "../axiosInstance";

export const registerApplicant = async (
  data: ApplicantRegistrationData
): Promise<ApplicantRegisterResponseDto> => {
  const response = await applicantApi.post("/api/Auth/register", data);

  return response.data;
};
