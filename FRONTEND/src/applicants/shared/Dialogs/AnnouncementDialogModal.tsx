import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IAnnouncement } from "@/models/adminModels/IAnnouncement";
import { ExternalLink, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  announcement: IAnnouncement;
};

const AnnouncementDialogModal = ({
  announcement,
  isOpen,
  onOpenChange,
}: Props) => {
  const navigate = useNavigate();
  const handleClose = () => {
    onOpenChange(false);
  };
  const handleViewMore = () => {
    navigate("announcements");
  };
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm md:max-w-xl bg-secondary text-primary border-primary rounded-lg p-0 overflow-hidden [&>button:last-child]:hidden">
        <div className="relative">
          <div className="h-[300px] overflow-hidden">
            <img
              src={announcement.attachmentPath}
              className="object-fill w-full"
            />
          </div>
          <div className="text-center px-4 my-2">
            <DialogTitle className="text-2xl text-start font-extrabold ">
              {announcement.title}
            </DialogTitle>
          </div>
          <ScrollArea className="max-h-[300px] px-4" viewportRef={null}>
            <DialogDescription className="text-foreground text-base text-start font-semibold ">
              {announcement.content}{" "}
            </DialogDescription>
          </ScrollArea>
          <div
            onClick={handleClose}
            className="rounded-full bg-muted w-fit p-2 shadow-xl absolute top-0 right-0 m-2 hover:cursor-pointer hover:bg-muted/90"
          >
            <X size={32} />
          </div>
        </div>
        <div className="flex justify-center w-full">
          <Button
            onClick={handleViewMore}
            className="mb-2 mr-2 w-1/3 bg-white text-primary"
            variant={"secondary"}
          >
            Check out more! <ExternalLink />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AnnouncementDialogModal;
