import { IPaginatedQueryParams } from "../clientModels/queryModel/IPaginatedQueryModel";

export interface IWebhookQueryParams extends IPaginatedQueryParams {
    event_type?: string;
}

export interface IWebhookResponse {
    id: number;
    event_id: string;
    event_type: string;
    payload: string;
    summary: string;
    status: string;
    resource_id: string;
    updated_at: Date;
}