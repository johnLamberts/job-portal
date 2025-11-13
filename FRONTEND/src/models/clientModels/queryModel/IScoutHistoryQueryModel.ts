import { IPaginatedQueryParams } from "./IPaginatedQueryModel";

export interface IScoutHistoryQueryParams extends IPaginatedQueryParams{
    scoutSubject?: string;
    position?: string;
    jobType?: string;
}