import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Mail, ThumbsUp } from "lucide-react";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const AlertConfirmationDialog = ({ isOpen, onOpenChange }: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm User Access Update</AlertDialogTitle>
        </AlertDialogHeader>

        <AlertDialogDescription className="text-base ">
          Are you sure you want to update the user access for this employee?
        </AlertDialogDescription>
        <AlertDialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={() => {
              toast({
                title: "Toast!",
                description: "Update was saved.",
              });
              onOpenChange(false);
              // Handle email sending here
              // onOpenChange; // Close the main modal after sending
            }}
          >
            Save Changes
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertConfirmationDialog;
