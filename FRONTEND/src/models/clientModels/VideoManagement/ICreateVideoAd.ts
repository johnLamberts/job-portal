import { IEventResponseType } from "@/models/masterModels/RealTimeResponse/EventResponseType";

export interface ICreateVideoAd extends IEventResponseType {
  id: number;
  videoName: string;
  VideoFile: File | null;
  startDate: Date;
  endDate: Date;
  duration: number; //months
  isSuspended: boolean;
  isExpired: boolean;
}
