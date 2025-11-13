import { IEventResponseType } from "@/models/masterModels/RealTimeResponse/EventResponseType";

export interface IBannerModel extends IEventResponseType {
  id: string;
  view_count: string;
  exprd_date: string;
  valid_from: string;
  noMonths: string;
  FileExtension: string;
  FilePath: string;
  isActive: string;
  isExpired: number;
  valid_to: string;
  BannerFilePath?: File | undefined;
  bannerName: string;
  period_no: string;
  filePath: string;
  isSuspended: boolean;
}

export interface IBannerResponseDto {
  id: number;
  companyId: string;
  fileName: string;
  fileExtension: string;
  filePath: string;
  fileTypeId: number;
  isActive: number;
  getTimeAgo: string;
  isDeleted: boolean;
}

export interface ICreateBannerRequest {
  bannerName: string;
  bannerFilePath: File;
  validFrom: Date;
  noOfMonths: number;
}

export interface IRepostBannerRequest {
  bannerName: string;
  bannerId: number;
  validFrom: Date;
  noOfMonths: number;
}

export interface IEditBannerRequest {
  bannerName: string;
  bannerId: number;
  bannerFilePath: File;
}

// id = x.id,
// FileName = x.FileName,
// FileExtension = x.FileExtension,
// FilePath = _photoRenderingService.TransformImageUrlForRendering(x.FilePath, PhotoRenderingService.ApiEndpoint.ClientApi),
// FileTypeID = x.FileTypeID,

// isActive = x.isActive,
// getTimeAgo = getTimeAgo(x.UpdatedDate.ToString()),

// IsDeleted = x.IsDeleted
