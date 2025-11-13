import {
  IJobDetailResponse,
  IJobResponse,
} from "@/models/clientModels/Job/IJobResponse";
import { clientApi } from "../axiosInstance";
import {
  ICreateJobRequest,
  IRepostJobPostRequest,
  IUpdateJobPostRequest,
} from "@/models/clientModels/Job/ICreateJob";
import { IPostedJobQueryParams } from "@/models/clientModels/queryModel/IPostedJobQueryModel";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import {
  IAppliedApplicantResponse,
  IDownloadApplicantResumeRequest,
} from "@/models/clientModels/IAppliedApplicant";
import { IAppliedApplicantQueryParams } from "@/models/clientModels/queryModel/IAppliedApplicantQueryModel";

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

  getJobsExpired = async (queryParams: IPostedJobQueryParams) => {
    const response = await clientApi.get<IPaginatedResponse<IJobResponse>>(
      "/api/jobs/expired-list",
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
    // data.monthlySalaryRangeFrom = data.monthlySalaryRangeFrom?.toString();
    // data.monthlySalaryRangeTo = data.monthlySalaryRangeTo?.toString();
    const response = await clientApi.post<IJobResponse>("/api/jobs", data);

    return response.data;
  };

  updateJobPost = async (
    jobId: number | null,
    request: IUpdateJobPostRequest
  ) => {
    const response = await clientApi.put<IJobResponse>(
      `/api/jobs/${jobId}`,
      request
    );

    return response.data;
  };

  getJobDetailToEdit = async (jobId: number | null) => {
    const response = await clientApi.get<IJobDetailResponse>(
      `/api/jobs/${jobId}`
    );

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

  downloadApplicantResume = async (
    request: IDownloadApplicantResumeRequest
  ) => {
    const response = await clientApi.post(
      "/api/applied-applicants/download",
      request,
      { responseType: "blob" }
    );

    const blob = new Blob([response.data], {
      type: response.headers["content-type"],
    });

    // Trigger download
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.setAttribute("download", "Applicants_Resumes.zip");
    document.body.appendChild(link);
    link.click();

    window.URL.revokeObjectURL(url);
    document.body.removeChild(link);
  };

  changeStatusJobAd = async (jobId: number | null) => {
    const response = await clientApi.put<IJobDetailResponse>(
      `/api/jobs/change-status/${jobId}`
    );
    return response.data;
  };

  repostJobAd = async (request: IRepostJobPostRequest) => {
    const response = await clientApi.post<{ message: string }>(
      `/api/jobs/repost/${request.jobId}`,
      request
    );

    return response.data;
  };
}

export const _clientjobService = new JobService();
