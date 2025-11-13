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
import { deleteTermsAndConditions } from "@/services/admin/termsandconditions/termsandcondition-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type DeleteTermsAndConditionsDialog = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  deleteId: number;
};
const DeleteTermsAndConditionsDialog = ({
  isOpen,
  onOpenChange,
  deleteId,
}: DeleteTermsAndConditionsDialog) => {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: (deleteId: number) => deleteTermsAndConditions(deleteId),
    onSuccess: (success: any) => {
      queryClient.invalidateQueries({ queryKey: ["TermsAndConditionsData"] });
      toast.success(success.message);
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
  const handleDelete = () => {
    deleteMutation.mutate(deleteId);
  };
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
export default DeleteTermsAndConditionsDialog;
