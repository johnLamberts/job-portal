import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileWarning } from "lucide-react";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onConfirmAction: () => void;
  isFormDirty: boolean;
};

const ClosingNoticeDialog = ({
  isOpen,
  onOpenChange,
  onConfirmAction,
  isFormDirty,
}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-1">
            <FileWarning className="text-yellow-600 w-10 h-10" />
            Profile Registration{" "}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-y-3 items-left  justify-center">
          <h3 className="text-lg font-semibold text-muted-f">
            Are you sure you want to close the profile registration?
          </h3>

          <p className="text-base ">
            {" "}
            If you wish to close, you can provide your information in the
            profile section.
          </p>
        </div>

        <DialogFooter>
          <div className="flex justify-between items-center gap-x-3">
            <Button
              type="button"
              variant={"outline"}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            {isFormDirty ? (
              <Button type="button" onClick={onConfirmAction}>
                Save changes
              </Button>
            ) : (
              <Button type="button" onClick={onConfirmAction}>
                Close
              </Button>
            )}

            {/* <div className="flex items-center gap-x-3">
            <Button type="button" onClick={onConfirmAction} variant={"outline"}>
              Close without Saving
            </Button>
            <Button type="button" onClick={onConfirmAction}>
              Save changes
            </Button>
          </div> */}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClosingNoticeDialog;
