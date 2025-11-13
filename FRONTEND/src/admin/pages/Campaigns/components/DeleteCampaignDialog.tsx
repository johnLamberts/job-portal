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
import { deleteSpecialCampaign } from "@/services/admin/SpecialCampaign/Special-Campaign-service";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface RemoveCampaignAlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignId: number | undefined;
}
const RemoveCampaignAlertDialog = ({
  open,
  onOpenChange,
  campaignId,
}: RemoveCampaignAlertDialogProps) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: deleteSpecialCampaign,
    onMutate: () => {
      toast.loading("Deletion of Campaign...", {
        id: "delete-campaign",
      });
    },
    onSuccess: async () => {
      console.log("Campaign deleted successfully!");
      toast.dismiss("delete-campaign");
      toast.success("Campaign deleted successfully!");
      await queryClient.invalidateQueries({
        queryKey: ["SpecialCampaignMasterData"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["SpecialCampaignHistoryMasterData"],
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      console.error("Error updating campaign:", error);
      toast.error(
        "An error occurred while deleting the campaign. Please try again."
      );
      toast.dismiss("delete-campaign");
    },
  });

  const handleDelete = async () => {
    if (!campaignId) {
      console.log(campaignId);
      console.error("Campaign is null. Cannot proceed with deletion.");
      return;
    }
    mutation.mutate(campaignId);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger />
      <AlertDialogContent autoFocus={false}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Campaign</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This campaign will automatically stop
            and display to the campaign history.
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

export default RemoveCampaignAlertDialog;
