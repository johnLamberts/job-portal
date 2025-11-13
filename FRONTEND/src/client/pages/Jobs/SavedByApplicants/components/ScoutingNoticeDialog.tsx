import { description } from "@/client/pages/Register/CompanyAccountClassification";
import { AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onConfirm: () => void;
};

const ScoutingNoticeDialog = ({ isOpen, onOpenChange, onConfirm }: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Scout Applicant</AlertDialogTitle>
          {description && (
            <AlertDialogDescription className="text-base"></AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDescription className="md:text-base">
          You must send a scouting request in order for you to download the
          file.{" "}
        </AlertDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Close</AlertDialogCancel>
          <Button
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
          >
            Scout this Applicant
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ScoutingNoticeDialog;
