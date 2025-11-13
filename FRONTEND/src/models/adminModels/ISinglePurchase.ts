import { IPaginatedQueryParams } from "../clientModels/queryModel/IPaginatedQueryModel";

export interface ISinglePurchase {
  SinglePurchaseId: number;
  FeatureType: string;
  ValidityInMonths: number;
  FeatureCredits: number;
  Price: number;
  VAT: number;
  ReflectToClient: boolean;
  SchedulePlanToUpdate: string;
  SellingPoints: ISinglePurchaseSellingPoints[];
}

export interface ISinglePurchaseSellingPoints {
  SinglePurchaseMasterId: number;
  SellingPointsDescription: string;
  isDeleted: boolean;
}

export interface ISinglePurchaseResponse {
  singlePurchaseId: number;
  featureType: string;
  validityInMonths: number;
  featureCredits: number;
  price: number;
  vat: number;
  reflectToClient: boolean;
  schedulePlanToUpdate: Date;
  sellingPoints: ISinglePurchaseSellingPointsResponse[] | null;
}

export interface ISinglePurchaseSellingPointsResponse {
  sellingPointsId: number;
  sellingPointsDesc: string;
}

export interface ISinglePurchaseHistoryResponse {
  id: number;
  featureType: string;
  validityInMonths: string;
  featureCredits: number;
  price: number;
  vat: string;
  contentModified: string;
  updatedBy: string;
  updatedDate: Date;
}

export interface ISinglePurchaseHistoryQueryParams
  extends IPaginatedQueryParams {
  featureType?: string;
  validityInMonths?: string;
  featureCredits?: number;
  price?: number;
  vat?: number;
  contentModified: string;
  updatedBy: string;
  updatedDate: Date | null;
}
