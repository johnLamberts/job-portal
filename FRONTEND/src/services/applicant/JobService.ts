import { applicantApi } from "../axiosInstance";
import {
  ISavedJobDetailResponse,
  ISavedJobRequest,
  ISavedJobResponse,
  ISavedJobsCountResponse,
} from "@/models/applicantModels/ISavedJob";
import {
  IJobDetailResponse,
  IJobResponse,
  INoOfJobsPerCountryData,
  JobLanguagesCount,
} from "@/models/applicantModels/IJob";
import {
  IAppliedJobResponse,
  IAppliedJobsCountResponse,
  ICanApplyResponse,
  ISendFollowUpRequest,
} from "@/models/applicantModels/IAppliedJob";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { IAppliedJobQueryParams } from "@/models/applicantModels/queryModels/IAppliedJobQueryModel";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import { IPaginatedQueryParams } from "@/models/applicantModels/queryModels/IPaginatedQueryModel";

export class JobService {
  getRecommendedJobs = async (queryParams?: IJobQueryParams) => {
    const response = await applicantApi.post<IPaginatedResponse<IJobResponse>>(
      "/api/jobs",
      queryParams
    );

    console.log("Recommended Jobs: ", response.data);
    return response.data;
  };

  getRecommendedJobsForDashboard = async (queryParams?: IJobQueryParams) => {
    const response = await applicantApi.get<IPaginatedResponse<IJobResponse>>(
      "/api/dashboard/recommended-jobs",
      {
        params: queryParams,
      }
    );

    return response.data;
  };

  getJobDetailById = async (jobId?: number) => {
    // Validate the jobId before making the request
    if (!jobId || jobId <= 0) {
      console.warn("Invalid jobId. Skipping API request.");
      return null;
    }

    const response = await applicantApi.get<IJobDetailResponse>(
      `/api/jobs/${jobId}`
    );

    console.log(response.data);
    return response.data;
  };

  getNoOfJobsPerLanguageData = async (jobName?: string | undefined) => {
    const response = await applicantApi.get<JobLanguagesCount[]>(
      `/api/jobs/count-data/languages`,
      {
        params: { jobName: jobName },
      }
    );

    return response.data;
  };

  getNoOfJobsPerCountryData = async (jobName?: string | undefined) => {
    const response = await applicantApi.get<INoOfJobsPerCountryData[]>(
      "/api/jobs/count-data/countries",
      {
        params: { jobName: jobName },
      }
    );

    return response.data;
  };

  applyJob = async (formData: FormData) => {
    const response = await applicantApi.post(
      `/api/applied-jobs/apply`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };

  canApplyForJob = async () => {
    const response = await applicantApi.get<ICanApplyResponse>(
      "/api/applied-jobs/can-apply"
    );
    return response.data;
  };

  getAllSavedJobs = async (queryParams: IPaginatedQueryParams) => {
    const response = await applicantApi.get<
      IPaginatedResponse<ISavedJobResponse>
    >("/api/saved-jobs", { params: queryParams });
    return response.data;
  };

  getSavedJobDetail = async (jobId?: number) => {
    const response = await applicantApi.get<ISavedJobDetailResponse>(
      `/api/saved-jobs/${jobId}`
    );

    return response.data;
  };

  saveJob = async (jobIdToSave: number) => {
    const jobToSave: ISavedJobRequest = { jobId: jobIdToSave };
    const response = await applicantApi.post<ISavedJobResponse>(
      `/api/saved-jobs`,
      jobToSave
    );

    return response.data;
  };

  removeSaveJob = async (jobIdToRemove: number) => {
    const response = await applicantApi.delete(
      `/api/saved-jobs/${jobIdToRemove}`
    );
    return response;
  };

  getNumberOfSavedJobs = async () => {
    const response = await applicantApi.get<ISavedJobsCountResponse>(
      "/api/dashboard/saved-jobs-count"
    );
    return response.data;
  };

  getAppliedJobs = async (queryParams: IAppliedJobQueryParams) => {
    const response = await applicantApi.get<
      IPaginatedResponse<IAppliedJobResponse>
    >("/api/applied-jobs", {
      params: queryParams,
    });
    return response.data;
  };

  getNumberofAppliedJobs = async () => {
    const response = await applicantApi.get<IAppliedJobsCountResponse>(
      "/api/dashboard/applied-count"
    );
    return response.data;
  };

  sendFollowUpRequest = async (request: ISendFollowUpRequest) => {
    const response = await applicantApi.post(
      "/api/applied-jobs/follow-up",
      request
    );

    return response.data;
  };
}

export const _applicantJobService = new JobService();
