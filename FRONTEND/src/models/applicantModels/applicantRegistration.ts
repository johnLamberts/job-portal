import { IUser } from "./IUser";

export interface ApplicantRegistrationData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  nationality: string;
  country: string;
  city: string;
  currentAddress: string;
  foreignCurrentAddress?: string;
  gender: string;
  birthDate: string;
  maritalStatus: string;
  //   photoId: string | null;
  firstLanguage: string;
  secondLanguage?: string | undefined;
  thirdLanguage?: string | undefined;
  phoneNumbers: {
    id?: number | undefined;
    countryCode: string;
    phoneNumber: string;
  }[];
}

export interface PhoneNumber {
  id?: number | undefined;
  countryCode: string;
  phoneNumber: string;
}

export interface ApplicantRegisterResponseDto {
  accessToken: string;
  refreshToken: string;
  role: string;
  user: IUser;
}

export interface IVerifyAccountRequest {
  userId: string;
  token: string;
}

export interface ISuccessfulVerificationResponse
  extends ApplicantRegisterResponseDto {}
