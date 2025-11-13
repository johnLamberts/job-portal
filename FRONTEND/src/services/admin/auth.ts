import { LoginFormValues } from "@/admin/shared/LoginDialog";
import { adminApi } from "../axiosInstance";
import {
  ExpiryResult,
  LoginAdmin,
  LoginResponse,
} from "@/models/adminModels/login";
import { IPageMaster } from "@/models/adminModels/pagemaster";

export const loginAdmin = async (data: LoginAdmin): Promise<LoginResponse> => {
  const response = await adminApi.post<LoginResponse>(
    "/api/auth-admin/login",
    data
  );
  return response.data;
};
export const logoutAdmin = async (): Promise<void> => {
  const result = await adminApi.post("/api/auth-admin/logout");
  return result.data;
};

export const authorizePage = async () => {
  const token = localStorage.getItem("accessToken");

  const response = await adminApi.get<IPageMaster>(
    "api/page-authorization/page/user/access",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

// for package price, single purchase, and customized packages

export const authorizeAccess = async (data: LoginFormValues) => {
  const response = await adminApi.post("/api/auth-admin/auth-account", data);
  return response.data;
};

//For expiry token
export const authAccessTokenExpiry = async (): Promise<ExpiryResult> => {
  try {
    const response = await adminApi.get("/api/auth-admin/remaining-time");
    return {
      remainingSeconds: response.data.remainingSeconds,
    };
  } catch (err) {
    console.error("authAccessTokenExpiry failed", err);
    return { remainingSeconds: 0 };
  }
};
