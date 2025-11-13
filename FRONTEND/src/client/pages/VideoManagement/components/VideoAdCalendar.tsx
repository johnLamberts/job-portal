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
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
// import BannerAdCalendar from "@/client/components/shared/Calendar";
import { toast } from "sonner";
import { _clientVideoAdService } from "@/services/client/VideoAdService";
import { useMutation } from "@tanstack/react-query";
import VideoAdPreview from "./VideoAdPreview";
import CalendarPrime from "./CalendarPrime";

type Props = {
  getVideoAdsId: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedFile: File | null;
  inputVideoname: string;
  onDateSelect: (startDate: Date, endDate: Date) => void;
  onCloseParentDialog: (open: boolean) => void;
  refetchData: void;
};

interface HighlightDate {
  year: number;
  month: number;
  day: number;
  availability: number;
}

const VideoAdCalendar = ({
  getVideoAdsId,
  isOpen,
  onOpenChange,
  onDateSelect,
  inputVideoname,
  selectedFile,
  onCloseParentDialog,
  refetchData,
}: Props) => {
  const [isVideoCalendarOpen, setIsVideoCalendarOpen] = useState(false);
  const [isVideoPreviewOpen, setisVideoPreviewOpen] = useState(false);
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null);
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null);
  const [highlightDates, sethighlightDates] = useState<HighlightDate[]>([
    // {
    //   year : 2025,
    //   month : 5,
    //   day : 3,
    //   availability : 0
    // },
    // {
    //   year : 2025,
    //   month : 5,
    //   day : 11,
    //   availability : 0
    // },
    // {
    //   year : 2025,
    //   month : 5,
    //   day : 5,
    //   availability : 0
    // },
    // {
    //   year : 2025,
    //   month : 5,
    //   day : 12,
    //   availability : 0
    // },
  ]);
  useEffect(() => {
    if (isOpen) {
      mutSaveStarredUnread.mutate();
    }
  }, [isOpen]);

  const mutSaveStarredUnread = useMutation({
    mutationFn: _clientVideoAdService.getVidValidity,
    onSuccess: (d) => {
      console.log(d);

      sethighlightDates(d);
      setSelectedStartDate(null);
      setSelectedEndDate(null);
    },
    onError: (error: object) => {},
  });

  const handleDateSelect = (startDate: Date, endDate: Date) => {
    setSelectedStartDate(startDate);
    setSelectedEndDate(endDate);
    onDateSelect(startDate, endDate);
  };

  const handleClose = (open: boolean) => {
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="p-6 max-w-[24%] rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Select Your Schedule</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          You have{" "}
          <span className="text-foreground font-semibold">
            2 video ad credits
          </span>{" "}
          left.
        </DialogDescription>

        <CalendarPrime
          highlightDates={highlightDates}
          handleDateSelect={handleDateSelect}
        ></CalendarPrime>
        <DialogFooter>
          <Button
            variant="default"
            onClick={() => {
              if (!selectedStartDate || !selectedEndDate) {
                toast.error("Please select start and end date");
                return;
              }
              handleClose(false);
              setisVideoPreviewOpen(true);
            }}
          >
            Select Date
          </Button>
        </DialogFooter>
      </DialogContent>

      <VideoAdPreview
        getVideoAdsId={getVideoAdsId}
        isOpen={isVideoPreviewOpen}
        onOpenChange={setisVideoPreviewOpen}
        selectedFile={selectedFile}
        inputVideoname={inputVideoname}
        selectedStartDate={selectedStartDate}
        selectedEndDate={selectedEndDate}
        onCloseParentDialog={onCloseParentDialog}
        refetchData={refetchData}
      />
    </Dialog>
  );
};

export default VideoAdCalendar;
