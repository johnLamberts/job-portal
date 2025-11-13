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
import { TriangleAlert } from "lucide-react";

type Props = {
  title: string;
  description?: string;
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onConfirm: () => void;
  confirmString?: string;
};

const DeleteConfirmationModal = ({
  title,
  description,
  isOpen,
  onOpenChange,
  onConfirm,
  confirmString = "Remove",
}: Props) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {confirmString === "Delete" ? (
              <div className="flex items-center gap-2">
                <TriangleAlert className="w-11 h-11 inline-block ml-1 text-red-500" />
                {title}
              </div>
            ) : (
              title
            )}
          </AlertDialogTitle>
          {description && (
            <AlertDialogDescription className="text-base">
              {description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => onOpenChange(false)}>
            Cancel
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
          >
            {confirmString}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteConfirmationModal;
