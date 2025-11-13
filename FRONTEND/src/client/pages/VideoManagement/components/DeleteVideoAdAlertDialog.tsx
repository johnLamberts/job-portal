/*******************************************************************************
     VERSION     ROUND    DATE           PIC          DESCRIPTION
		 100-00-01   1     2025.06.11     OFFSHORE-ARMAND 
*******************************************************************************/
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: () => void;
};

const DeleteVideoAdAlertDialog = ({
  isOpen,
  onOpenChange,
  onRemove,
}: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Video Ad Deletion</AlertDialogTitle>
          <AlertDialogDescription>
            Deleting this video ad cannot be undone. Your video advertisement
            and reservation schedule will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={() => {
              onOpenChange(false);
              onRemove();
            }}
          >
            Remove
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteVideoAdAlertDialog;
