export interface IResetPasswordRequest {
  forgotPasswordToken: string;
  email: string;
  newPassword: string;
}
