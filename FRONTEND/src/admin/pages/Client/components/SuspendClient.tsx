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
import { suspendClient } from "@/services/admin/hiringcompanies/hirincompanies-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MonitorPause, MonitorX } from "lucide-react";
import { toast } from "sonner";

interface SuspendClientAlertDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  isSuspended: boolean;
}
const SuspendClientAlertDialog = ({
  isOpen,
  onOpenChange,
  clientId,
  isSuspended,
}: SuspendClientAlertDialogProps) => {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: suspendClient,
    onMutate: () => {
      toast.loading("Suspending client account...", {
        id: "suspend-client",
      });
    },
    onSuccess: async () => {
      console.log("Suspend client account successfully!");
      toast.dismiss("suspend-client");
      toast.success("Suspend client account successfully!");
      await queryClient.invalidateQueries({
        queryKey: ["hiringCompaniesData"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["allClients"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["countData"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["hiringCompaniesEmails"],
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      console.error("Error suspending client account:", error);
      toast.error(
        "An error occurred while suspending the client account. Please try again."
      );
      toast.dismiss("suspend-client");
    },
  });

  const handleSuspension = async () => {
    if (!clientId) {
      return;
    }
    mutation.mutate(clientId);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger />
      <AlertDialogContent autoFocus={false}>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isSuspended
              ? "Unsuspend Client Account"
              : "Suspend Client Account"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {!isSuspended ? (
              <>
                Suspending this account will immediately restrict the user from
                accessing the platform due to a policy or terms of service
                violation. You can review or revoke the suspension anytime from
                the client module.
              </>
            ) : (
              <>
                Unsuspending this account will restore the user’s access to the
                platform. Please ensure you’ve reviewed the account’s compliance
                before proceeding.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-yellow-500" onClick={handleSuspension}>
            {!isSuspended ? (
              <>
                <MonitorX size={25} className="mr-1" />
                Yes, suspend it
              </>
            ) : (
              <>
                <MonitorPause size={25} className="mr-1" />
                Yes, unsuspend it
              </>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default SuspendClientAlertDialog;
