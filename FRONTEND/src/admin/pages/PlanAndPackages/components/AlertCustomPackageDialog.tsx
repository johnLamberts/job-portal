import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type AlertCustomPackageDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (confirmed: boolean) => void; // Accepts a callback

  actionType: string; // "INSERT" or "UPDATE"
};

const AlertCustomPackageDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,

  actionType,
}: AlertCustomPackageDialogProps) => {
  const handleConfirm = () => {
    onConfirm(true); // Pass true when confirmed
    onOpenChange(false); // Close the dialog
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-yellow-100">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Are you sure you want to to{" "}
            {actionType == "INSERT" ? "add" : "update"} this package?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Once confirmed, this cannot be retracted. Kindly double-check if all
            the details are correct. Please click "Continue" to proceed. Thank
            you.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => onOpenChange(false)}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertCustomPackageDialog;
