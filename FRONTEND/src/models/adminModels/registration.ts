export interface RegisterAdmin {
  appUserId?: string;
  employeeId: string;
  firstname: string;
  lastname: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  positionId: number;
  role: string;
  gender: string;
}

export interface IUpdateAdmin {
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  positionId: string;
  role: string;
  gender: string;
  status: string;
}
