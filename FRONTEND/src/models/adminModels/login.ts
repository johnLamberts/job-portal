export interface LoginAdmin {
  username: string;
  password: string;
}

interface AppUserDto {
  id: string;
  email: string;
}
export interface LoginResponse {
  authToken: string;
  accessToken: string;
  refreshToken: string;
  user: AppUserDto;
  role: string;
  authorizedPage: string[];
  authorizedSubPage: string[];
}

export interface ExpiryResult {
  remainingSeconds: number;
  newAccessToken?: string;
}
