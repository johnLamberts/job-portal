export interface IUploadedDocumentResponse {
  id: number;
  appUserId: string;
  companyEmail: string;
  companyType: string;
  verificationStatus: boolean;
  fileName: string;
  fileExtension: string;
  fileTypeID: string;
  documentStatus: string;
  createDate: string;
  createId: string;
  updateDate: string;
}
