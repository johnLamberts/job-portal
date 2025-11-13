import { useEffect,useState } from "react";
import { AxiosError } from "axios";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { boolean } from "zod";
import SuccesView from "./SuccesView";
import {
  ICreateBannerRequest,
  IEditBannerRequest,
  IRepostBannerRequest,
} from "@/models/clientModels/Banner/IBanner";
import {
  editBanner,
  repostBanner,
  saveBanner,
  getCalendarDate,
} from "@/services/client/Banner/ServicesBanner";
type Props = {
  isOpenPreview: boolean;
  onOpenChange: (open: boolean) => void;
  validFrom : string;
  bannerImg : string;
  createBannerReq: ICreateBannerRequest | null;
};

const BannerPreviewDialog = ({isOpenPreview,onOpenChange,validFrom,bannerImg,createBannerReq }: Props) => {
  const [isSuccessViewDialog,setIsSuccessViewDialog] = useState(false);
  const [triggerConfetti,setTriggerConfetti] = useState(false);
  const [disableSave,setdisableSave] = useState(false);

  const createNewBanner = () => {
    //createBannerMutation.mutate(createBannerReq);
    
  }

  const createBannerMutation = useMutation({
    mutationFn: saveBanner,
    onSuccess: async (responseData) => {

    },
    onError: (error: AxiosError<{ message: string }>) => {

    },
  });

  return (
    <Dialog open={isOpenPreview} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle> Preview</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          <div className="flex justify-between">
            <div></div>
            <Button
              variant="default"
            >
              <Calendar size={18} className="mr-2" />
              {validFrom}
            </Button>
          </div>
        </DialogDescription>
        <CardContent className="p-4 ">
          <div className="h-[500px] w-full flex justify-center">
            <img
              src={bannerImg}
              className="rounded-lg border border-border w-auto h-auto"
            ></img>
          </div>
          <div className="mt-12 pl-6 pr-3">
            By posting this banner ad are confirming that you have read,
            understood and agreed to{" "}
            <a href="#" className="text-blue-700">
              Terms & Conditions
            </a>{" "}
            including
            <a href="#" className="text-blue-700">
              Privacy Policy
            </a>{" "}
            in posting banner advertisement.
          </div>
        </CardContent>
        <CardFooter className="flex justify-end mt-3 pb-0">
          <div className="flex justify-end space-x-2 mt-4">
            <Button
              disabled={disableSave}
              onClick={(e) => {
                e.preventDefault();

                // toast.warning("This date is not available");
                // toast.error("This date is not available");

                setdisableSave(true);
                setTriggerConfetti(false);
                setTimeout(() => {
                  setIsSuccessViewDialog(true);
                  setTriggerConfetti(true);
                }, 10);
              }}
            >
              Post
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
        </CardFooter>
      </DialogContent>
      <SuccesView
        triggerConfetti={triggerConfetti}
        isOpen={isSuccessViewDialog}
        onOpenChange={setIsSuccessViewDialog}
        setTriggerConfetti={setTriggerConfetti}
      />
    </Dialog>
  );
};

export default BannerPreviewDialog;
