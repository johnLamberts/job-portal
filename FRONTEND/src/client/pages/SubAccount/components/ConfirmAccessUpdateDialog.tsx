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
import { Spinner } from "@/components/ui/spinner";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
};

const ConfirmAccessUpdateDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  isPending,
}: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Page Access Update</AlertDialogTitle>
        </AlertDialogHeader>

        <AlertDialogDescription className="text-base ">
          Are you sure you want to update the page access for this sub account?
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
          <Button variant="default" onClick={onConfirm} disabled={isPending}>
            {isPending ? "Saving..." : "Save Changes"}{" "}
            <Spinner className="text-white" show={isPending} />
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmAccessUpdateDialog;
