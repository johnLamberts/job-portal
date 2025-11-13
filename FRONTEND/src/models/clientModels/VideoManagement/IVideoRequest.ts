export interface ICreateVideoAdRequest {
  videoName: string;
  videoFile: File | null;
  thumbnailName: string;
  thumbnailFile: File;
  startDate: Date | string;
  noOfMonths: number;
}

export interface IEditVideoAdRequest {
  videoId: number;
  videoName: string;
  videoFile: File;
  thumbnailName: string;
  thumbnailFile: File;
}

export interface IRepostVideoAdRequest {
  videoId: number;
  videoName: string;
  startDate: Date;
  noOfMonths: number;
}
