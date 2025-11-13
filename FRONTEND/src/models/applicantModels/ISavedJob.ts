import { IJobDetailResponse, IJobResponse } from "./IJob";

export interface ISavedJobResponse extends IJobResponse {}

export interface ISavedJobRequest {
  jobId: number;
}

export interface ISavedJobDetailResponse extends IJobDetailResponse {}

export interface IDeleteSaveJobRequest extends ISavedJobRequest {}

export interface ISavedJobsCountResponse {
  savedJobsCount: number;
}
