import { clientApi } from "@/services/axiosInstance";
import { ClientLoginInfo } from "@/models/clientModels/Client";
import { IAuthorizedPages } from "@/services/PageService";

export interface ClientLogInResponse {
  companyId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  companyName: string;
  role: string[];
  subAccInfo: {
    userName: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  clientInformation: {
    verificationStatus: boolean;
  };
  authorizedPages: IAuthorizedPages[];
}

export const loginClient = async (data: ClientLoginInfo) => {
  const result = await clientApi.post<ClientLogInResponse>(
    "/api/Auth/client-login",
    data
  );
  localStorage.setItem("subAcc_username", result.data.subAccInfo.userName);
  localStorage.setItem("subAcc_firstname", result.data.subAccInfo.firstName);
  localStorage.setItem("subAcc_lastname", result.data.subAccInfo.lastName!);
  localStorage.setItem("subAcc_email", result.data.subAccInfo.email!);
  return result.data;
};
