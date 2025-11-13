import { IPackage } from "@/models/adminModels/IPackagePriceMaster";
import { ISinglePurchaseResponse } from "../../adminModels/ISinglePurchase";
import { IEventResponseType } from "./EventResponseType";
import { IAppliedApplicantResponse } from "@/models/clientModels/IAppliedApplicant";

export interface IRTUpdatedSinglePurchaseMasterResponse
  extends IEventResponseType,
    ISinglePurchaseResponse {
  singlePurchaseIdToRemove: number;
}

export interface IRTUpdatedPackageMasterResponse
  extends IEventResponseType,
    IPackage {
  itemIdToRemove?: number;
}

export interface IRTUpdatedJobItemStatusResponse extends IEventResponseType {
  jobId: number;
  clientId: string;
  isSuspended: boolean;
}

export interface IRTUpdatedAppliedApplicantResponse
  extends IAppliedApplicantResponse,
    IEventResponseType {}
