import {
  IJobDetailResponse,
  IJobResponse,
} from "@/models/clientModels/Job/IJobResponse";
import { applicantApi, clientApi } from "../axiosInstance";
import { ICreateJobRequest } from "@/models/clientModels/Job/ICreateJob";
import { IPostedJobQueryParams } from "@/models/clientModels/queryModel/IPostedJobQueryModel";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import {
  IAppliedApplicantPersonalInformation,
  IAppliedApplicantResponse,
  IAppliedApplicantStatusCount,
  IDownloadApplicantResumeRequest,
  IDownloadSingleApplicantRequest,
  IUpdateApplicantStatusRequest,
} from "@/models/clientModels/IAppliedApplicant";
import { IAppliedApplicantQueryParams } from "@/models/clientModels/queryModel/IAppliedApplicantQueryModel";
import { ApplicantProfileResponseDto } from "@/models/applicantModels/applicantProfile";
import { IPaginatedQueryParams } from "@/models/applicantModels/queryModels/IPaginatedQueryModel";
import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { IApplicantWhoSavedJob } from "@/models/clientModels/Job/IApplicantsWhoSavedJob";
import { AxiosResponse } from "axios";
import { downloadFileHandler } from "@/helpers/downloadFileHandler";

export class JobService {
  getJobs = async (queryParams: IPostedJobQueryParams) => {
    const response = await clientApi.get<IPaginatedResponse<IJobResponse>>(
      "/api/jobs",
      {
        params: queryParams,
      }
    );
    return response.data;
  };

  getJobDetailById = async (jobId: number | null) => {
    const response = await clientApi.get<IJobDetailResponse>(
      `/api/jobs/${jobId}`
    );
    return response.data;
  };

  postJob = async (data: ICreateJobRequest) => {
    const response = await clientApi.post<IJobResponse>("/api/jobs", data);

    return response.data;
  };

  getAppliedApplicants = async (
    jobId: number | null,
    queryParams: IAppliedApplicantQueryParams
  ) => {
    const response = await clientApi.get<
      IPaginatedResponse<IAppliedApplicantResponse>
    >(`/api/applied-applicants/${jobId}`, { params: queryParams });

    return response.data;
  };

  getAppliedApplicantDetailById = async (
    jobId: number | null,
    applicantId: string | null
  ) => {
    const response = await clientApi.get<ApplicantProfileResponseDto>(
      `/api/applied-applicants/${jobId}/applicants/${applicantId}`
    );
    return response.data;
  };

  getAppliedApplicantPersonalDetailById = async (
    jobId: number | null,
    applicantId: string | null
  ) => {
    const response = await clientApi.get<IAppliedApplicantPersonalInformation>(
      `/api/applied-applicants/${jobId}/applicants/${applicantId}/personal-details`
    );

    return response.data;
  };

  getApplicantsWhoSaved = async (
    jobId: number | null,
    queryParams: IPaginatedQueryParams
  ) => {
    const response = await clientApi.get<
      PaginatedResponse<IApplicantWhoSavedJob>
    >(`/api/jobs/${jobId}/saves`, { params: queryParams });

    return response.data;
  };

  updateApplicantStatus = async ({
    jobId,
    applicantIdToUpdate,
    request,
  }: {
    jobId: number;
    applicantIdToUpdate: string;
    request: IUpdateApplicantStatusRequest;
  }) => {
    const response = await clientApi.post(
      `/api/applied-applicants/${jobId}/applicants/${applicantIdToUpdate}`,
      request
    );

    return response.data;
  };

  getAppliedStatusCountSummary = async (jobId: number) => {
    const response = await clientApi.get<IAppliedApplicantStatusCount>(
      `/api/applied-applicants/${jobId}/status-count-summary`
    );

    return response.data;
  };

  //  Multiple applicant resume download
  downloadApplicantResume = async (
    request: IDownloadApplicantResumeRequest,
    downloadType: "single" | "multiple",
    fileName: string
  ) => {
    let response: AxiosResponse<any, any> | null = null;
    if (downloadType == "multiple") {
      response = await clientApi.post(
        "/api/applied-applicants/download",
        request,
        { responseType: "blob" }
      );
    } else {
      response = await clientApi.post(
        `/api/applied-applicants/${request.applicantId}/download-resume`,
        request,
        { responseType: "blob" }
      );
    }

    if (response != null) {
      downloadFileHandler(response, fileName);
    }
  };

  downloadSingleApplicantResume = async (
    request: IDownloadSingleApplicantRequest,
    fileName: string
  ) => {
    const response = await clientApi.post(
      `/api/applied-applicants/${request.applicantId}/download-resume`,
      request,
      { responseType: "blob" }
    );

    if (response != null) {
      downloadFileHandler(response, fileName);
    }
  };

  downloadApplicantUploads = async (id: number) => {
    const url = `/api/applicant-profile/uploaded-files/download/${id}`;

    const response = await applicantApi.get(url, {
      responseType: "blob",
    });
    const contentDisposition = response.headers["content-disposition"];
    let fileName = "downloaded_file";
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
    // Create a blob URL for the file
    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));

    // Create an anchor element and trigger download
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();

    // Clean up the blob URL
    window.URL.revokeObjectURL(blobUrl);
    document.body.removeChild(anchor);
  };
}

export const _clientjobService = new JobService();
