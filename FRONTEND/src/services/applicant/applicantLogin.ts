import {
  ApplicantLoginData,
  ApplicantLoginResponse,
} from "@/models/applicantModels/applicantLogin";
import { applicantApi } from "../axiosInstance";

export const loginApplicant = async (
  data: ApplicantLoginData
): Promise<ApplicantLoginResponse> => {
  const response = await applicantApi.post<ApplicantLoginResponse>(
    "/api/Auth/login",
    data
  );
  return response.data;
};
