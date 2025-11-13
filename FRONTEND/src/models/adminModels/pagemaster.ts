export interface IPageMaster {
  pageMasterId: number;
  pageName: string;
  pageModule: string;
  pageUrl: string;
  pageAccess: boolean;
  permissionName: string | null;
  mustBeAuthorized: boolean;
  hasSubModule: boolean;
  responseSubPageMasterDtos: ISubPageMaster[];
}

export interface ISubPageMaster {
  subPageMasterId: number;
  subPageName: string;
  subPageUrl: string;
  pageMasterId: number;
  subPageAccess: boolean;
  subPageIndex: string;
  permissionName: string;
  mustBeAuthorized: boolean;
}

// Interface for sub-page authorization
export interface IRequestSubPageMasterAuthorizationAdminDto {
  SubPageMasterId: number;
  SubPageName: string;
  SubPageAccess: boolean;
}
// Interface for page authorization
export interface IRequestPageMasterAuthorizationAdminDto {
  PageMasterId: number;
  PageName: string;
  PageAccess: boolean;
  RequestSubPageMasterDtos: IRequestSubPageMasterAuthorizationAdminDto[];
}

export interface IPageMasterRequest {
  pageMasterId?: number | null;
  pageName: string;
  pageModule: string;
  permissionName: string | undefined;
  pageUrl: string;
  role: string;
  mustBeAuthorized: boolean;
  hasSubModule: boolean | undefined;
  subPageMastersDto?: ISubPageMasterRequest[];
}

export interface ISubPageMasterRequest {
  subPageName: string;
  subPageUrl: string;
  subPageIndex: string;
  permissionName: string;
  mustBeAuthorized: boolean;
}

export interface IPageMasterModuleResponse {
  pageModule: string[];
}
