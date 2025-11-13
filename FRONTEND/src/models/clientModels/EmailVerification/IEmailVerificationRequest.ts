export interface IEmailVerificationRequest {
  emailToVerify: string;
  verificationToken: string;
}

export interface IResendEmailVerificationRequest {
  emailToVerify: string;
}
