import { IUser } from "./IUser";

export interface ApplicantLoginData {
  email: string;
  password: string;
}

export interface ApplicantLoginResponse {
  accessToken: string;
  refreshToken: string;
  user: IUser;
  role: string;
  avatarIcon?: string;
  gender?: number;
}
