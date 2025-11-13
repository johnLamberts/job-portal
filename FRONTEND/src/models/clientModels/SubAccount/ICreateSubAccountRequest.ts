export interface ICreateSubAccountRequest {
  username: string;
  password?: string;
  firstName: string;
  lastName: string;
  middleName: string;
  role: string;
  companyEmail: string;
  countryCode: string;
  phoneNumber: string;
}
