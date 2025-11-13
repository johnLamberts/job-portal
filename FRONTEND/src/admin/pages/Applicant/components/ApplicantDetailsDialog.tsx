import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import DownloadProfileSelectionDialog from "./DownloadProfileSelectionDialog";
import { useState } from "react";
import { PreviewProfileDialogAdmin } from "@/applicants/shared/ProfileRegistrationFormDialog/PreviewProfileDialog";

interface ApplicantsDetailsDialogProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  applicantId: string | null;
}

const ApplicantDetailsDialog = ({
  isOpen,
  onClose,
  applicantId,
}: ApplicantsDetailsDialogProps) => {
  const [isDownloadProfileDialogOpen, setIsDownloadProfileDialogOpen] =
    useState(false);

  // console.log(data, "applicantData");
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[100vh] p-2 items-center rounded-md overflow-y-auto">
        <DialogTitle className="text-xl font-semibold text-accent-foreground mb-3">
          Applicant Details
        </DialogTitle>

        <ScrollArea className="h-full w-full p-4" viewportRef={null}>
          <PreviewProfileDialogAdmin applicantId={applicantId || ""} />
        </ScrollArea>
      </DialogContent>

      <DownloadProfileSelectionDialog
        isOpen={isDownloadProfileDialogOpen}
        onOpenChange={setIsDownloadProfileDialogOpen}
        applicantId={applicantId}
      />
    </Dialog>
  );
};

export default ApplicantDetailsDialog;
