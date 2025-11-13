export interface UserInfo {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  roleId: number;
  roleName: string;
}

export interface UserMaster {
  id: number;
  appUserInfo: UserInfo;
  nationality: string;
  position: string | null;
  country: string;
  gender: string;
}
