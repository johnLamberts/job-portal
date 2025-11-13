import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onConfirm: () => void;
};

const OrderConfirmationDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Order Confirmation</DialogTitle>
        </DialogHeader>

        <div>
          <h4>
            Confirming this invoice will generate an invoice payment request.
            Are you sure you want to proceed?
          </h4>
        </div>
        <DialogFooter className="">
          <Button variant={"outline"} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OrderConfirmationDialog;
