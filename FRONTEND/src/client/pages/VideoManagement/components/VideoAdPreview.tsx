/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.06.11     OFFSHORE-ARMAND 
*******************************************************************************/
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { _clientVideoAdService } from "@/services/client/VideoAdService";
import { useMutation } from "@tanstack/react-query";
import moment from "moment";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { VideoAdCreationFormType } from "../VideoAdManagement";
import {
  ICreateVideoAdRequest,
  IEditVideoAdRequest,
  IRepostVideoAdRequest,
} from "@/models/clientModels/VideoManagement/IVideoRequest";
import { AxiosError } from "axios";

type Props = {
  videoAdFormData: VideoAdCreationFormType;
  getVideoAdsId: number;
  videoPath: string;
  setIsShowVideoForm: (open: boolean) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;

  onSuccessfulTransaction: () => void;
};
const VideoAdPreview = ({
  videoAdFormData,
  getVideoAdsId,
  videoPath,
  isOpen,
  onOpenChange,

  onSuccessfulTransaction,
}: Props) => {
  const [IsDisableButton, setIsDisableButton] = useState(false);

  const derivedEndDate = videoAdFormData?.selectedStartDate
    ? moment(videoAdFormData.selectedStartDate)
        .add(videoAdFormData.noMonths, "months")
        .calendar()
    : null;

  const handleCreateVideoAd = () => {
    // For handling action or edit request
    if (videoAdFormData.action == "Create") {
      if (videoAdFormData && videoAdFormData.videoFile) {
        const newVideoAdModel: ICreateVideoAdRequest = {
          videoFile: videoAdFormData.videoFile,
          videoName: videoAdFormData.videoName!,
          startDate: videoAdFormData
            .selectedStartDate!.toISOString()
            .split("T")[0],
          noOfMonths: videoAdFormData.noMonths!,
        };
        console.log(newVideoAdModel);
        createVideoAdMutation.mutate(newVideoAdModel);
      }

      return;
    }

    if (videoAdFormData.action == "Edit") {
      if (videoAdFormData && videoAdFormData.videoFile && getVideoAdsId != 0) {
        const request: IEditVideoAdRequest = {
          videoFile: videoAdFormData.videoFile,
          videoName: videoAdFormData.videoName!,
          videoId: getVideoAdsId,
        };
        editVideoAdMutation.mutate(request);
      }
      return;
    }

    if (videoAdFormData.action == "Repost") {
      if (videoAdFormData && getVideoAdsId != 0) {
        const request: IRepostVideoAdRequest = {
          videoId: getVideoAdsId,
          noOfMonths: videoAdFormData.noMonths!,
          videoName: videoAdFormData.videoName!,
          startDate: videoAdFormData
            .selectedStartDate!.toISOString()
            .split("T")[0],
        };
        repostVideoAdMutation.mutate(request);
      }
      return;
    }
  };

  const createVideoAdMutation = useMutation({
    mutationFn: _clientVideoAdService.postVideoAd,
    onSuccess: async (responseData) => {
      toast.success(responseData.message);
      onSuccessfulTransaction();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.message);
    },
  });

  const repostVideoAdMutation = useMutation({
    mutationFn: _clientVideoAdService.repostVideoAd,
    onSuccess: async (responseData) => {
      toast.success(responseData.message);
      onSuccessfulTransaction();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.message);
    },
  });

  const editVideoAdMutation = useMutation({
    mutationFn: _clientVideoAdService.editVideoAd,
    onSuccess: async (responseData) => {
      toast.success(responseData.message);
      onSuccessfulTransaction();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.message);
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-5 max-w-xl rounded border border-accent">
        <div>
          <DialogTitle>Preview</DialogTitle>
        </div>
        <DialogDescription className="flex flex-col justify-center text-center gap-y-3">
          <div className="font-bold text-black text-lg">
            {videoAdFormData?.videoName || ""}
          </div>
          <div className="justify-center h-[250px]">
            {/* If Creating or Editing Video Ad */}
            {videoAdFormData.videoFile &&
              (videoAdFormData.action === "Create" ||
                videoAdFormData.action === "Edit") && (
                <video
                  src={URL.createObjectURL(videoAdFormData?.videoFile || "")}
                  controls
                  className="h-full w-full object-cover rounded"
                ></video>
              )}

            {/* If Reposting Video Ad */}
            {videoAdFormData.action === "Repost" && (
              <video
                src={videoPath}
                controls
                className="h-full w-full object-cover rounded"
              ></video>
            )}
          </div>
          <div className="w-full flex justify-between">
            <div className="">
              <DialogDescription className="text-xl font-bold font-arial text-black">
                VIEWS: {0}
              </DialogDescription>
            </div>
          </div>
          <DialogDescription>
            <div className="w-full flex justify-between">
              <div>
                <div className="">
                  <DialogDescription className="text-base font-bold text-muted-foreground">
                    Start Date:{" "}
                    <span className=" text-base font-normal text-muted-foreground">
                      {videoAdFormData?.selectedStartDate
                        ? moment(videoAdFormData.selectedStartDate).format("LL")
                        : ""}
                    </span>
                  </DialogDescription>
                </div>
                <div className="">
                  <DialogDescription className="text-left text-base font-bold text-muted-foreground">
                    End Date:{" "}
                    <span className="text-base font-normal text-muted-foreground">
                      {derivedEndDate
                        ? moment(derivedEndDate).format("LL")
                        : ""}
                    </span>
                  </DialogDescription>
                </div>
              </div>
            </div>
          </DialogDescription>
          <Separator className="my-2" />
          <DialogDescription>
            <div className="w-full flex justify-between">
              <div>
                <DialogDescription className="text-left text-base font-bold text-muted-foreground">
                  Video Ad Credits:{" "}
                  <span className="ml-5 text-base font-normal text-muted-foreground">
                    {100}
                  </span>
                </DialogDescription>
                <DialogDescription className="text-left text-base font-bold text-muted-foreground">
                  Deductions:{" "}
                  <span className="ml-16 text-base font-normal text-muted-foreground">
                    {10}
                  </span>
                </DialogDescription>
                <DialogDescription className="text-left text-base font-bold text-muted-foreground">
                  Balance Credits:{" "}
                  <span className="ml-8 text-base font-normal text-muted-foreground">
                    {90}
                  </span>
                </DialogDescription>
              </div>
            </div>
          </DialogDescription>
        </DialogDescription>
        <DialogFooter>
          <Button
            disabled={IsDisableButton}
            variant="default"
            onClick={() => {
              handleCreateVideoAd();
            }}
          >
            Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
export default VideoAdPreview;
