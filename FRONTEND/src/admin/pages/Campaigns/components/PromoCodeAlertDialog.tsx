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
import { IActivation } from "@/models/adminModels/IVoucherPromocode";
import { activationPromoCodeCampaign } from "@/services/admin/SpecialCampaign/Voucher-PromoCode-Campaign-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type AlertCustomPromoCodeDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (confirmed: boolean) => void; // Accepts a callback
  alertMessage: string;
  isActive: string;
  promoCodeID: number;
};

const AlertCustomPromoCodeDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  alertMessage,
  isActive,
  promoCodeID,
}: AlertCustomPromoCodeDialogProps) => {
  const handleConfirm = () => {
    onConfirm(true); // Pass true when confirmed
    onOpenChange(false); // Close the dialog
    const ActivationPromoCode: IActivation = {
      PromoID: promoCodeID,
      IsActive: isActive,
    };
    console.log(ActivationPromoCode, "Data to be insert");
    mutation.mutate(ActivationPromoCode);
  };

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: activationPromoCodeCampaign,
    onMutate: () => {
      toast.loading("Promo Code Activation...", {
        id: "promoCode-activation",
      });
    },
    onSuccess: async () => {
      toast.dismiss("promoCode-activation");
      toast.success("Promo Code Status Updated successfully!");
      await queryClient.invalidateQueries({
        queryKey: ["PromoCodeVoucherData"],
      });
      await queryClient.refetchQueries({
        queryKey: ["PromoCodeVoucherData"],
      });
      setTimeout(() => onOpenChange(false), 100);
    },
    onError: (error: Error) => {
      console.error("Error updating promocode:", error);
      toast.dismiss("promoCode-activation");
      toast.error("Failed to update status.");
    },
  });

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-yellow-100 dark:bg-[hsl(20_8%_12%)]">
        <AlertDialogHeader>
          <AlertDialogTitle>{alertMessage}</AlertDialogTitle>
          <AlertDialogDescription></AlertDialogDescription>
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

export default AlertCustomPromoCodeDialog;
