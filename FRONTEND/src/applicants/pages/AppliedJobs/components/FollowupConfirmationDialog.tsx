import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
};

const FollowupConfirmationDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  isPending,
}: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-md max-w-sm md:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Send a follow up for your application?
          </AlertDialogTitle>
          <AlertDialogDescription>
            You're about to send a follow up request for you job application.
            The follow up request will be enabled again after 7 days. Do you
            wish to continue?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex flex-row items-center justify-end gap-x-2">
          <Button onClick={() => onOpenChange(false)} variant={"outline"}>
            Cancel
          </Button>
          <Button variant="default" onClick={onConfirm} disabled={isPending}>
            {isPending ? "Sending..." : "Send a Follow Up"}{" "}
            <Spinner className="text-white" show={isPending} />
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default FollowupConfirmationDialog;
