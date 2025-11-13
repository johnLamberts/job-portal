import {
  IAccountVerification,
  IClientInfo,
  IRequestUpdateDocumentStatus,
} from "@/models/adminModels/IAccountVerification";
import { QueryParams } from "@/models/adminModels/queryparams";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { adminApi } from "@/services/axiosInstance";

export const getAllUnverifiedClients = async (queryParams: QueryParams) => {
  const { data } = await adminApi.post<PaginatedResponse<IAccountVerification>>(
    "/api/account-verifications/get-all",
    queryParams
  );

  return data;
};

export const getClientDetailsById = async (id: string) => {
  if (!id) {
    return null;
  }
  const result = await adminApi.get<IClientInfo>(
    `/api/account-verifications/${id}`
  );
  return result.data;
};

export const getSubmittedDocu = async (id: string) => {
  const result = await adminApi.get<IAccountVerification>(
    `/api/CreditAuth/get-all/pages/access/client/${id}`
  );
  return result.data;
};

export const getVerifyClientInfo = async (id: string) => {
  if (!id) {
    return null;
  }
  const result = await adminApi.get<IClientInfo>(
    `/api/account-verifications/get-client-info/${id}`
  );
  return result.data;
};

export const updateDocumentStatus = async (
  documents: IRequestUpdateDocumentStatus
) => {
  const result = await adminApi.patch(
    `/api/account-verifications/documents/${documents.id}`,
    documents
  );
  return result.data;
};

export const downloadDocument = async (documentId: number) => {
  try {
    const response = await adminApi.get(
      `api/account-verifications/downloads/${documentId}`,
      {
        responseType: "blob", // Important to get binary data (PDF)
      }
    );
    // Extract filename from Content-Disposition header
    const contentDisposition = response.headers["content-disposition"];
    let fileName = "downloaded-file.pdf"; // Default filename

    if (contentDisposition) {
      const match = contentDisposition.match(
        /filename\*?=(?:UTF-8''|")?([^";]+)/
      );
      if (match && match[1]) {
        fileName = decodeURIComponent(match[1]);
      }
    }

    // Create a download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();

    // Clean up resources
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error downloading resume:", error);
  }
};
/* this request function is for uploading file check line 83
export const uploadDocumentForAbroad = async (files: FormData, id: string) => {
  const result = await adminApi.post(
    `/api/account-verifications/upload/${id}`,
    files,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return result.data;
};
*/

export const approvedRejectForAbroad = async (status: boolean, id: string) => {
  console.log("status", status);
  const result = await adminApi.post(
    `/api/account-verifications/update-status/${id}`,
    status,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  return result.data;
};

export const getCount = async () => {
  const result = await adminApi.get("/api/account-verifications/count");
  return result.data;
};
