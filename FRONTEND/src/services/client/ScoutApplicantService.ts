import {
  IDownloadApplicantResumeRequest,
  IScoutApplicantSendEmail,
  ISendScoutRequest,
} from "@/models/clientModels/ScoutApplicant/IScoutApplicantRequest";
import { clientApi } from "../axiosInstance";
import { QueryParams } from "@/models/clientModels/ScoutApplicant/QueryParams";
import { IScoutApplicant } from "@/models/clientModels/ScoutApplicant/IScoutApplicantResponse";
import { IScoutHistoryQueryParams } from "@/models/clientModels/queryModel/IScoutHistoryQueryModel";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import {
  IscoutHistoryDownloadFiles,
  IScoutHistoryResponse,
} from "@/models/clientModels/ScoutApplicant/ScoutHistory/IScoutHistoryResponse";

export class ScoutApplicantService {
  getApplicants = async (queryParams: QueryParams) => {
    const response = await clientApi.post<IPaginatedResponse<IScoutApplicant>>(
      "api/scout-applicant/get-scout-applicant",
      queryParams
    );
    return response.data;
  };

  getScoutApplicantCredits = async () => {
    try {
      const response = await clientApi.get("/api/scout-applicant");
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  getScoutApplicantSavedJobs = async () => {
    try {
      const response = await clientApi.get(
        "/api/scout-applicant/get-job-count"
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  getScoutedApplicants = async () => {
    try {
      const response = await clientApi.get(
        "/api/scout-applicant/get-scouted-talent-count"
      );
      return response.data;
    } catch (error: any) {
      throw error.response ? error.response.data : error;
    }
  };
  scoutApplicant = async (data: IScoutApplicantSendEmail) => {
    const formData = new FormData();
    if (data.Attachment) {
      // Match the DTO property name
      data.Attachment.forEach((file) => {
        formData.append("Attachments", file); // Case-sensitive match
      });
    }
    formData.append("ApplicantId", data.ApplicantId);
    formData.append("Subject", data.Subject);
    formData.append("Message", data.Message);
    // Handle ScheduledEmail with proper type checking
    if (data.ScheduledEmail) {
      if (data.ScheduledEmail != "") {
        formData.append("ScheduledEmail", data.ScheduledEmail);
      } else if (typeof data.ScheduledEmail === "string") {
        formData.append("ScheduledEmail", data.ScheduledEmail);
      } else {
        // Fallback for other types (numbers, etc.)
        formData.append("ScheduledEmail", String(data.ScheduledEmail));
      }
    }

    const response = await clientApi.post(
      "/api/scout-applicant/send-email",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  };

  sendScoutRequest = async (data: ISendScoutRequest) => {
    const formData = new FormData();
    if (data.Attachment) {
      formData.append("Attachment", data.Attachment);
    }
    formData.append("ApplicantId", data.Id);
    formData.append("Subject", data.Subject);
    formData.append("Message", data.Message);

    const response = await clientApi.post("/api/scout-applicant", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  };

  getScoutedApplicantById = async (query: { applicantId: string | null }) => {
    const response = await clientApi.get<IScoutApplicant>(
      `/api/scout-applicant/${query.applicantId}`
    );

    return response.data;
  };

  getScoutApplicantHistory = async (queryParams: IScoutHistoryQueryParams) => {
    try {
      const response = await clientApi.get<
        IPaginatedResponse<IScoutHistoryResponse>
      >("/api/scout-applicant/get-history-list", {
        params: queryParams,
      });
      return response.data;
    } catch (error) {
      console.error("Fetch failed:", error);
      throw error;
    }
  };

  downloadApplicantResume = async (
    request: IDownloadApplicantResumeRequest
  ) => {
    try {
      const response = await clientApi.post(
        "/api/scout-applicant/download",
        request,
        { responseType: "blob" }
      );

      // Extract and clean filename
      const contentDisposition = response.headers["content-disposition"];
      let filename = "resume.pdf";

      if (contentDisposition) {
        // Handle both filename and filename* formats
        const filenameRegex =
          /filename\*?=['"]?(?:UTF-\d['"]*)?([^;\r\n"']*)['"]?;?/i;
        const matches = contentDisposition.match(filenameRegex);

        if (matches && matches[1]) {
          // Clean the filename
          filename = matches[1]
            .replace(/^UTF-8''/i, "") // Remove UTF-8 prefix if exists
            .replace(/%3B/g, "") // Remove encoded semicolons
            .replace(/%20/g, " ") // Convert %20 to spaces
            .replace(/%25/g, "%") // Fix double-encoded %
            .replace(/_filename_=/i, ""); // Remove artifacts

          // Final URI decoding
          filename = decodeURIComponent(filename);
        }
      }

      // Fallback if still has encoding artifacts
      if (filename.includes("%")) {
        filename = filename.split("_%3B")[0]; // Take part before encoding artifacts
      }

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
      throw error;
    }
  };

  downloadScoutHistoryAttachment = async (
    request: IscoutHistoryDownloadFiles
  ) => {
    try {
      const response = await clientApi.post(
        "/api/scout-applicant/download-history-attachment",
        request,
        { responseType: "blob" }
      );

      // Extract and clean filename
      const contentDisposition = response.headers["content-disposition"];
      let filename = "attachment";

      if (contentDisposition) {
        const filenameRegex =
          /filename\*?=['"]?(?:UTF-\d['"]*)?([^;\r\n"']*)['"]?;?/i;
        const matches = contentDisposition.match(filenameRegex);

        if (matches && matches[1]) {
          filename = matches[1]
            .replace(/^UTF-8''/i, "")
            .replace(/%20/g, " ")
            .replace(/%25/g, "%")
            .replace(/_filename_=/i, "");

          filename = decodeURIComponent(filename);
        }
      }

      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Download failed:", error);
      throw error;
    }
  };

  updateAction = async (ApplicantId: number, Action: number) => {
    const response = await clientApi.put<boolean>(
      `/api/scout-applicant/update-action`,
      {
        ApplicantId,
        Action,
      }
    );
    return response.data;
  };
}

export const _scoutApplicantService = new ScoutApplicantService();
