import {
  IApplicantSecurityQuestion,
  ISecurityQuestion,
} from "@/models/adminModels/ISecurityQuestion";
import { adminApi, applicantApi } from "../axiosInstance";

export const getSecurityQuestions = async () => {
  const response = await adminApi.get<Array<ISecurityQuestion>>(
    "/api/security-questions",
  );

  return response.data;
};

export const getApplicantSecurityQuestions = async (email: string) => {
  const response = await applicantApi.get<Array<IApplicantSecurityQuestion>>(
    "/api/applicant-security-questions?" + new URLSearchParams({ email }),
  );
  return response.data;
};

export const verifyApplicantSecurityQuestion = async (data: {
  email: string;
  answer: string;
  securityQuestionID: number;
}) => {
  const response = await applicantApi.post<boolean>(
    "/api/applicant-security-questions?" +
      new URLSearchParams({
        email: data.email,
        securityQuestionID: data.securityQuestionID.toString(),
        answer: data.answer,
      }),
  );
  return response.data;
};
