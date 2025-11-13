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
import { deleteArticle } from "@/services/admin/Blog/blog-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface RemoveArticleAlertDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  articleId: number | null;
}
const RemoveArticleAlertDialog = ({
  isOpen,
  onOpenChange,
  articleId,
}: RemoveArticleAlertDialogProps) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: deleteArticle,
    onMutate: () => {
      toast.loading("Deletion of Article...", {
        id: "delete-article",
      });
    },
    onSuccess: async () => {
      console.log("Article deleted successfully!");
      toast.dismiss("delete-article");
      toast.success("Article deleted successfully!");
      await queryClient.invalidateQueries({ queryKey: ["BlogList"] });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      console.error("Error updating article:", error);
      toast.error(
        "An error occurred while deleting the article. Please try again."
      );
      toast.dismiss("delete-article");
    },
  });

  const handleDelete = async () => {
    if (!articleId) {
      return;
    }
    mutation.mutate(articleId);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger />
      <AlertDialogContent autoFocus={false}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Article</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            article in the web app.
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

export default RemoveArticleAlertDialog;
