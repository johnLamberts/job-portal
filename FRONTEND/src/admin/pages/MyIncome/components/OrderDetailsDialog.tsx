import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import PreviewOrderDetails from "./PreviewOrderDetails";

interface PreviewOrderDetails {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  orderId: string;
  clientId: string;
}

const OrderDetailsDialog = ({
  isOpen,
  onClose,
  orderId,
  clientId,
}: PreviewOrderDetails) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[100vh] items-center rounded-md overflow-y-auto">
        <ScrollArea className="h-full w-full" viewportRef={null}>
          <PreviewOrderDetails orderId={orderId} clientId={clientId} />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailsDialog;
