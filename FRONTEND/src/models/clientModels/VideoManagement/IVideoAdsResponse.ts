export interface IVideoAdsResponse {
  id: number;
  clientInformationId: string;
  videoName: string;
  videoPath: string;
  startDate: string;
  endDate: string;
  length: number;
  isSuspended: boolean;
  duration: number; //
  viewCount: number;
  videoThumbnailPath?: string;
}
