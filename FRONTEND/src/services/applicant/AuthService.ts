import {
  ApplicantLoginData,
  ApplicantLoginResponse,
} from "@/models/applicantModels/applicantLogin";
import { applicantApi } from "../axiosInstance";
import {
  ApplicantRegisterResponseDto,
  ApplicantRegistrationData,
  ISuccessfulVerificationResponse,
  IVerifyAccountRequest,
} from "@/models/applicantModels/applicantRegistration";
import { IForgotPasswordRequest } from "@/models/applicantModels/IForgotPasword";
import { IResetPasswordRequest } from "@/models/applicantModels/IResetPassword";
import { FaqCategory } from "@/models/adminModels/Ifaq";

export class AuthService {
  loginApplicant = async (
    data: ApplicantLoginData
  ): Promise<ApplicantLoginResponse> => {
    const response = await applicantApi.post<ApplicantLoginResponse>(
      "/api/Auth/login",
      data
    );
    return response.data;
  };

  registerApplicant = async (
    data: ApplicantRegistrationData
  ): Promise<ApplicantRegisterResponseDto> => {
    const response = await applicantApi.post("/api/Auth/register", data);
    console.log(response.data);

    return response.data;
  };

  verifyEmailAccount = async (request: IVerifyAccountRequest) => {
    const response = await applicantApi.get<ISuccessfulVerificationResponse>(
      "/api/Auth/verify-email",
      {
        params: request,
      }
    );
    return response.data;
  };

  resendVerificationEmail = async (payload: { email: string | null }) => {
    const response = await applicantApi.post(
      "/api/Auth/resend-verification",
      payload
    );

    return response.data;
  };

  forgotPassword = async (request: IForgotPasswordRequest) => {
    const response = await applicantApi.post(
      "/api/Auth/forgot-password",
      request
    );

    return response.data;
  };

  forgotPasswordViaSecurityQuestions = async (
    request: IForgotPasswordRequest
  ) => {
    const response = await applicantApi.post<{ resetLink: string }>(
      "/api/Auth/forgot-password-via-security-question",
      request
    );

    return response.data;
  };

  resetPassword = async (request: IResetPasswordRequest) => {
    const response = await applicantApi.post(
      "/api/Auth/password-reset",
      request
    );

    return response.data;
  };

  //added
  getQuestionAnswer = async (request: {
    TargetUser: string;
    Question: string;
    CategoryID: number;
  }) => {
    const response = await applicantApi.get<{ answer: string }>(
      `/api/ChatBot/applicant-faq`,
      {
        params: request,
      }
    );

    return response.data;
  };

  getQuestionList = async (request: {
    TargetUser: string;
    CategoryID: number;
  }) => {
    const response = await applicantApi.get<{ questions: string[] }>(
      "api/ChatBot/applicant-questions",
      {
        params: request,
      }
    );
    return response.data;
  };

  getCategoryOptions = async (TargetUser: string) => {
    const response = await applicantApi.get<FaqCategory[]>(
      "api/ChatBot/applicant-category",
      {
        params: { TargetUser },
      }
    );
    return response.data;
  };
}

export const _applicantAuthService = new AuthService();
