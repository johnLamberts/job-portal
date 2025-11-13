export interface IPageAuthorization {
    pageAuthId: number
    pageMasterId: number
    pageName: string
    canReadWrite: boolean
}
export interface PageAccess {
    appUserId: string;
    pageMasterId: number;
    pageAuthId: number;
    canReadWrite: boolean;
    pageName: string | null;
    pathName: string | null;
    role: string | null;
}

export interface Page {
    pageMasterId: number;
    pageIndex: string;
    pageName: string;
    pageModule: string;
    clientDefault: boolean;
    adminDefault: boolean;
    moderatorDefault: boolean;
    applicantDefault: boolean;
    role: string;
    hasSubModule: boolean;
    pathName: string;
    pageAccess: PageAccess[];
}

export interface RootObject {
    appUserId: string;
    pageAccess: Page[];
}
