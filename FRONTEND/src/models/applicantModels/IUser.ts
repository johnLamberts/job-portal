export interface IUser {
  id: string;
  email: string;
  avatarIcon?: string;
  firstName?: string;
  lastName?: string;
  gender?: number;
}

export interface IClientUser {
  id: string;
  companyName?: string;
  companyEmail: string;
  companyLogo?: string;
  subscriptionStatus?: string;
}
