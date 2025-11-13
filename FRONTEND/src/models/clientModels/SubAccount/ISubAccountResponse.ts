export interface ISubAccountResponse {
  appUserId: string;
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  middleName: string;
  role: string;
  companyEmail: string;
  countryCode: string;
  phoneNumber: string;
  status: "Active" | "Inactive";
  createDate: string;
  lastLogin: string;
  permissions: Array<{
    module: string;
    accessLevel: "View" | "Edit" | "Admin";
  }>;
  accessPages: PageAccessInformationResponseDto[];
}

interface MainPageAccessResponseDto {
  pageId: number;
  pageName: string;
  pageModule: string;
  permissionName: string | null;
}

interface SubPageAccessResponseDto {
  pageId: number;
  pageName: string;
  pageModule: string;
  permissionName: string | null;
}

interface PageAccessInformationResponseDto {
  accessId: number;
  mainPage: MainPageAccessResponseDto;
  subPage?: SubPageAccessResponseDto | null;
  createdDate: string;
  updatedDate?: string | null;
}
