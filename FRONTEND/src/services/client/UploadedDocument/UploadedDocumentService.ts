import { IUploadedDocumentResponse } from "@/models/clientModels/UploadedDocuments/IUploadedDocumentResponse";
import { clientApi } from "@/services/axiosInstance";

export class UploadedDocumentService {
  getUploadedDocuments = async () => {
    const response = await clientApi.get<IUploadedDocumentResponse[]>(
      "/api/uploaded-documents"
    );

    return response.data;
  };

  downloadDocument = async (request: { documentIdToDownload: number }) => {
    const response = await clientApi.post(
      "/api/uploaded-documents/download",
      request,
      {
        responseType: "blob",
      }
    );

    // Extract filename from Content-Disposition header
    const contentDisposition = response.headers["content-disposition"];
    let fileName = "downloaded-file"; // Default fallback

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="(.+?)"/);
      if (match && match[1]) {
        fileName = match[1];
      }
    }

    const blob = new Blob([response.data], {
      type: response.headers["content-type"],
    });

    // Create a blob URL for the file
    const blobUrl = window.URL.createObjectURL(blob);

    // Create an anchor element and trigger download
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.setAttribute("download", fileName);
    document.body.appendChild(anchor);
    anchor.click();

    // Clean up the blob URL
    window.URL.revokeObjectURL(blobUrl);
    document.body.removeChild(anchor);
  };

  uploadDocument = async (request: FormData) => {
    const response = await clientApi.post("/api/uploaded-documents", request, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  };

  uploadMultipleDocumentsForVerification = async (request: FormData) => {
    const response = await clientApi.post(
      "/api/Clients/upload-documents",
      request,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };

  updateUploadedDocument = async (request: FormData) => {
    const response = await clientApi.put("/api/uploaded-documents", request, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  };
}

export const _clientUploadedDocumentService = new UploadedDocumentService();
