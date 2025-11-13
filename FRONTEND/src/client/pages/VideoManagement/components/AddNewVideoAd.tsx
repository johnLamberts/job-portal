/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.06.11     OFFSHORE-ARMAND 
*******************************************************************************/
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "lucide-react";
import { useEffect,useState } from "react";
import { Button } from "@/components/ui/button";
import VideoAdCalendar from "./VideoAdCalendar";
import { z } from "zod";
import VideoAdGuide from "./VideoAdGuide";
import { toast } from "sonner";


type Props = {
  getVideoAdsId: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  refetchData: void
};

const AddNewVideoAd = ({ getVideoAdsId,isOpen, onOpenChange,refetchData }: Props) => {
  const [isVideoAdDialogOpen, setIsVideoAdDialogOpen] = useState(false);
  const [isVideoAdGuideOpen, setIsVideoAdGuideOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [inputVideoname, setInputVideoName] = useState("");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setInputVideoName(event.target.value);
  };



  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>{getVideoAdsId > 0 ? "Edit Video Ad" : "Post Your New Video Ad"}</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          You have{" "}
          <span className="text-foreground font-semibold">
            2 Video Ad credits
          </span>{" "}
          left.
        </DialogDescription>
        {/* Email Form */}
        <form className="space-y-4 mt-1 text-foreground">
          {/* Recipient's Email
        <div className="flex flex-col">
          <Label
            htmlFor="email"
            className="text-sm font-medium text-muted-foreground"
          >
            To:
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="Email is provided"
            readOnly
            className="mt-1 p-2 border rounded cursor-not-allowed"
          />
        </div> */}
          {/* Subject Line */}
          <div className="flex flex-col">
            <Label htmlFor="subject" className="text-sm font-medium text-muted-foreground">Video Name</Label>
            <Input id="name" type="text" onChange={handleTextChange}></Input>
          </div>
          <div className="flex flex-col">
            <Label
              htmlFor="subject"
              className="text-sm font-medium text-muted-foreground "
            >
              Upload Your Video Here:
            </Label>
            <Input id="picture" type="file" onChange={handleFileChange} />
            <a className="mt-1 text-blue-900 font-bold cursor-pointer"
            onClick={(e)=>{
              e.preventDefault();
              setIsVideoAdGuideOpen(true);
            }}>
              <small>Video Advertising Guide</small>
            </a>
          </div>

          <div className="flex justify-end space-x-2 mt-4">
            <Button
              variant="default"
              onClick={(e) => {
                e.preventDefault();
                if(!inputVideoname || !selectedFile){
                  toast.error("Missing required fields");
                  return;
                }
                /* Logic to send email */
                //setIsAlertConfirmationOpen(true);
                setIsVideoAdDialogOpen(true);
              }}
            >
              <Calendar size={18} className="mr-2" />
              Choose Schedule
            </Button>
            {/* Alert Dialog Confirmation */}
            <Button
              variant="ghost"
              onClick={(e) => {
                e.preventDefault();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
      <VideoAdCalendar
        getVideoAdsId={getVideoAdsId}
        isOpen={isVideoAdDialogOpen}
        onOpenChange={setIsVideoAdDialogOpen}
        selectedFile={selectedFile}
        inputVideoname = {inputVideoname}
        onDateSelect={handleDateSelect}
        onCloseParentDialog={onOpenChange}
        refetchData = {refetchData}
      />

      <VideoAdGuide
        isOpen={isVideoAdGuideOpen}
        onOpenChange={setIsVideoAdGuideOpen}
      />
    </Dialog>
  );
};

export default AddNewVideoAd;
