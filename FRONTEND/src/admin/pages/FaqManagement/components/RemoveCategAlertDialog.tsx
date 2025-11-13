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
import { FaqCategory } from "@/models/adminModels/Ifaq";
import { Trash2 } from "lucide-react";
import { deleteCategory } from "@/services/admin/faq/faq-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface RemoveCategAlertDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categItem: FaqCategory | null;
}
const RemoveCategAlertDialog = ({
  isOpen,
  onOpenChange,
  categItem,
}: RemoveCategAlertDialogProps) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: deleteCategory,
    onMutate: () => {
      toast.loading("Removing categ...", { id: "delete-categ" });
    },
    onSuccess: async () => {
      toast.dismiss("delete-categ");
      toast.success("Category Remove Successfully.");
      await queryClient.invalidateQueries({ queryKey: ["FaqCategoryData"] });
      await queryClient.refetchQueries({
        queryKey: ["FaqCategoryData"],
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast.error("Failed to delete the Category.");
      toast.dismiss("delete-categ");
      console.log("error", error);
    },
  });

  console.log(categItem);
  const handleDelete = async () => {
    if (!categItem) {
      console.error("Category is null. Cannot proceed with deletion.");
      return;
    }
    mutation.mutate(categItem.categoryID);
    onOpenChange(false);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Category</AlertDialogTitle>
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
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 size={18} className="mr-1" />
            Yes, remove it
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
export default RemoveCategAlertDialog;
