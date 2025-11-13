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
import { IAnnouncement } from "@/models/adminModels/IAnnouncement";
import { deleteAnnouncement } from "@/services/admin/announcement/announcement-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface RemoveAnnouncementAlertDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  announcement: IAnnouncement | null;
}
const RemoveAnnouncementAlertDialog = ({
  isOpen,
  onOpenChange,
  announcement,
}: RemoveAnnouncementAlertDialogProps) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: deleteAnnouncement,
    onMutate: () => {
      toast.loading("Deletion of Announcement...", {
        id: "delete-announcement",
      });
    },
    onSuccess: async () => {
      console.log("Announcement deleted successfully!");
      toast.dismiss("delete-announcement");
      toast.success("Announcement deleted successfully!");
      await queryClient.invalidateQueries({ queryKey: ["AnnouncementData"] });
      await queryClient.invalidateQueries({ queryKey: ["AnnouncementCounts"] });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      console.error("Error updating announcement:", error);
      toast.error(
        "An error occurred while deleting the announcement. Please try again."
      );
      toast.dismiss("delete-announcement");
    },
  });

  const handleDelete = async () => {
    if (!announcement) {
      console.error("Announcement is null. Cannot proceed with deletion.");
      return;
    }
    mutation.mutate(announcement.id);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger />
      <AlertDialogContent autoFocus={false}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Announcement</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            announcement in the web app.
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

export default RemoveAnnouncementAlertDialog;
