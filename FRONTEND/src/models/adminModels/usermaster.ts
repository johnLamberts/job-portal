export type AdminData = {
  items: Array<IUserMaster>;
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
};

export type QueryParams = {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: string;
  searchTerm: string;
};

export interface UserInfo {
  appUserId: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  roleId: number;
  roleName: string;
  gender: boolean;
  position: string;
  status: boolean;
}

export interface IUserMaster {
  adminUserId: string;
  employeeId: string;
  userName: string;
  role: string;
  status: boolean;
}

export interface IChangePassword {
  password: string;
  confirmPassword: string;
}
