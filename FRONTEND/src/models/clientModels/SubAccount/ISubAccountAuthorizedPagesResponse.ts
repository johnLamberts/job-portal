export interface ISubAccountAuthorizedPagesResponse {
  subAccountId: number;
  firstName: string;
  lastName: string;
  userName: string;
  role: string;
  pageAccessInformation: IPageInformationResponse[];
}

interface IPageInformationResponse {
  pageAccessId: number;
  mainPage: IMainPageAccessResponseDto;
  subPage?: ISubPageAccessResponseDto | null;
  createdDate: string;
  updatedDate: string;
}

interface IMainPageAccessResponseDto {
  pageId: number;
  pageName: string;
  pageModule: string;
  pageAccess: boolean;
}

interface ISubPageAccessResponseDto {
  pageId: number;
  pageName: string;
  pageModule: string;
  pageAccess: boolean;
}
