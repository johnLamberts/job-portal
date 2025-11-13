import { clientApi } from "./axiosInstance";

export interface IPageWithSubPages {
  mainPageName: string;
  mainPageIndex: string;
  hasAccess: boolean;
  isDisabled: boolean;
  subPages: {
    subPageName: string;
    subPageIndex: string;
    hasAccess: false;
    isDisabled: boolean;
  }[];
}

export interface IAuthorizedPages {
  pageId: number;
  pageIndex: string;
  route: string;
  pageName: string;
  isMustBeVerified: boolean;
  // icon?: string;
}

export interface IAccessiblePages {
  pageIndex: string;
  routeName: string;
  permission: string;

  // icon?: string;
}

export class PageService {
  getAuthorizedPagesForClientPortal = async () => {
    const response = await clientApi.get<IAccessiblePages[]>("/api/pages");
    return response.data;
  };

  getAllClientPagesWithSubPages = async () => {
    const response = await clientApi.get<IPageWithSubPages[]>(
      "/api/pages/all-client-pages"
    );
    return response.data;
  };

  reloadPageModule = async () => {
    const response = await clientApi.get<IAuthorizedPages[]>(
      "/api/pages/auth-module"
    );
    return response.data;
  };
  verifyAccount = async () => {
    const response = await clientApi.get<IAuthorizedPages[]>(
      "/api/pages/verify-modulerights"
    );
    return response.data;
  };
}

export const _pageService = new PageService();
