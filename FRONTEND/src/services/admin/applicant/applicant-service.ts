import {
  IApplicant,
  IApplicantCount,
  IApplicantEmail,
  IApplicantProfile,
} from "@/models/adminModels/IApplicant";
import { PaginatedResponse } from "@/models/adminModels/IPaginatedResponse";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi } from "@/services/axiosInstance";
import axios from "axios";
import { toast } from "sonner";

export const getAllVerifiedApplicants = async (queryParams: QueryParams) => {
  const response = await adminApi.post<PaginatedResponse<IApplicant>>(
    "api/applicant/get-all-verified-applicant",

    queryParams
  );
  return response.data;
};

export const getAllVerifiedApplicantsEmail = async () => {
  const response = await adminApi.post<IApplicantEmail>(
    "api/applicant/get-all-verified-email"
  );
  return response.data;
};

export const getAllUnverifiedApplicantsEmail = async () => {
  const response = await adminApi.post<IApplicantEmail>(
    "api/applicant/get-all-unverified-email"
  );
  return response.data;
};

export const getAllUnVerifiedApplicants = async (queryParams: QueryParams) => {
  const response = await adminApi.post<PaginatedResponse<IApplicant>>(
    "api/applicant/get-all-unverified-applicant",
    queryParams
  );
  return response.data;
};

export const getApplicantById = async (id: string | null) => {
  const response = await adminApi.get<IApplicantProfile>(`api/applicant/${id}`);
  return response.data;
};

export const generateApplicantExcel = async (ids: string[], status: string) => {
  const response = await adminApi.post(
    "api/applicant/generate",
    { ids, status },
    {
      responseType: "arraybuffer",
    }
  );

  if (response.status !== 200) {
    throw new Error("Failed to generate Excel file");
  }

  return { data: response.data, headers: response.headers };
};

export const getGenerateResume = async (applicantId: string) => {
  try {
    const response = await adminApi.get(
      `api/applicant/generate-resume/${applicantId}`,
      {
        responseType: "blob", // Important to get binary data (PDF)
      }
    );

    // Create a download link
    const url = window.URL.createObjectURL(
      new Blob([response.data], { type: "application/pdf" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "generated-resume.pdf"); // Filename for download
    document.body.appendChild(link);
    link.click();

    // Clean up resources
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
    console.log(response);
    toast.success("Successfully downloaded resume");
  } catch (error) {
    console.error("Error downloading resume:", error);

    if (axios.isAxiosError(error)) {
      const errorMessage =
        error.response?.data?.message || "Failed to download resume.";
      toast.error(errorMessage);
    } else {
      toast.error("An unexpected error occurred.");
    }
  }
};

export const getRawResume = async (
  applicantId: string | null,
  resumeType: number
) => {
  if (!applicantId) {
    toast.error("Invalid applicant ID.");
    return;
  }

  try {
    const response = await adminApi.get<Blob>(
      `api/applicant/resume/${resumeType}/${applicantId}`,
      {
        responseType: "blob", // Ensures binary data (PDF)
      }
    );
    const contentDisposition = response.headers["content-disposition"];
    let fileName = "default-filename.pdf"; // Default filename
    if (contentDisposition) {
      const utf8FilenameMatch = contentDisposition.match(
        /filename\*=UTF-8''(.+)/
      );
      if (utf8FilenameMatch?.[1]) {
        fileName = decodeURIComponent(utf8FilenameMatch[1]);
      } else {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch?.[1]) {
          fileName = filenameMatch[1];
        }
      }
    }

    // Get the filename from the Content-Disposition header

    // console.log(response);
    // if (contentDisposition && contentDisposition.includes("filename=")) {
    //   // Extract the filename from the header (removes quotes)
    //   const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
    //   if (fileNameMatch && fileNameMatch[1]) {
    //     fileName = fileNameMatch[1];
    //   }
    // }

    // Create a URL for the Blob data
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");

    // Set the filename for the download
    link.href = url;
    link.setAttribute("download", fileName); // Use the dynamically extracted filename
    document.body.appendChild(link);
    link.click();

    // Cleanup resources
    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);

    toast.success("Resume downloaded successfully!");
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error("Axios error response:", error.response?.data);
      const errorMessage =
        error.response?.data?.Message || "Applicant has no uploaded resume yet";
      toast.error(errorMessage);
    } else {
      toast.error("Unexpected error.");
    }
  }
};
export const sendEmailApplicant = async (data: FormData) => {
  const response = await adminApi.post("api/applicant/send-email", data);
  return response.data;
};
export const getApplicantCount = async (status: string) => {
  const response = await adminApi.post<IApplicantCount>(
    `api/applicant/count/${status}`
  );
  return response.data.data;
};
export const getAllApplicants = async () => {
  const response = await adminApi.get("api/applicant/select-all");
  return response.data;
};
