export interface IUpdateUploadedDocumentRequest {
  documentIdToReplace: number;
  fileTypeID: string;
  updatedFile: FormData;
}
