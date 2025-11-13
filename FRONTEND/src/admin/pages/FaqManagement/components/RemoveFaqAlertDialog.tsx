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
import { Faq } from "@/models/adminModels/Ifaq";
import { Trash2 } from "lucide-react";
import { deleteFaqs } from "@/services/admin/faq/faq-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface RemoveFaqAlertDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  faqItem: Faq | null;
}
const RemoveFaqsAlertDialog = ({
  isOpen,
  onOpenChange,
  faqItem,
}: RemoveFaqAlertDialogProps) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: deleteFaqs,
    onMutate: () => {
      toast.loading("Removing faq...", { id: "delete-faq" });
    },
    onSuccess: async () => {
      toast.dismiss("delete-faq");
      toast.success("Faq Removed Successfully.");

      await queryClient.invalidateQueries({
        queryKey: ["FaqsData"],
        refetchType: "active",
      });

      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast.error("Failed to delete the FAQs item.");
      toast.dismiss("delete-faq");
      console.log("error", error);
    },
  });

  const handleDelete = async () => {
    if (!faqItem) {
      console.error("FAQs is null. Cannot proceed with deletion.");
      return;
    }
    mutation.mutate(faqItem.id);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete FAQ</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the FAQ
            in the web app.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            variant="secondary"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            //   onClick={() => {
            //     handleDelete;
            //     onOpenChange(false);
            //     // Handle email sending here
            //     // onOpenChange; // Close the main modal after sending
            //   }}
          >
            <Trash2 size={18} className="mr-1" />
            Yes, remove it
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
export default RemoveFaqsAlertDialog;
