// VerifyClientInfo.tsx
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import DocumentStatusForm from "./DocumentStatusForm"; // Adjust the path as needed
import {
  approvedRejectForAbroad,
  getClientDetailsById,
  updateDocumentStatus,
} from "@/services/admin/AccountVerification/AccountVerification-service";
import { IClientUpload } from "@/models/adminModels/IAccountVerification";
import { toast } from "sonner";
import UpdateAuthorizationDialog from "../../CreditAuthorization/components/UpdateAuthorizationDialog";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
};

const VerifyClientInfo: React.FC<Props> = ({
  isOpen,
  onOpenChange,
  clientId,
}) => {
  const [acceptedCounter, setAcceptedCounter] = useState<number>(0);
  const [isCreditAuthorizationDialogOpen, setIsCreditAuthorizationDialogOpen] =
    useState<boolean>(false);
  const queryClient = useQueryClient();
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const [status, setStatus] = useState<boolean>(false);

  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const confirmSubmission = () => {
    return new Promise<boolean>((resolve) => {
      setConfirmResolve(() => resolve);
      setIsConfirmationDialogOpen(true);
    });
  };
  const handleConfirm = (confirmed: boolean) => {
    //console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setIsConfirmationDialogOpen(false);
  };

  const { data: clientinfo, isLoading } = useQuery({
    queryKey: ["uploadedDocuments", clientId],
    queryFn: () => getClientDetailsById(clientId),
    staleTime: 5000,
    // enabled: true,
    enabled: !!clientId, // Only fetch if clientId is provided
  });
  console.log(clientinfo);

  const updateMutation = useMutation({
    mutationFn: updateDocumentStatus,
    onMutate: () => {
      toast.loading("Updating document status...", {
        id: "update-document",
      });
    },
    onSuccess: async (success: any) => {
      toast.dismiss("update-document");
      toast.success("Successfully updated document status.");
      console.log("success", success);
      if (clientinfo?.country == "Philippines") {
        if (
          success?.data?.companyType === "Recruitment Firm" &&
          success?.data?.acceptedCounter === 3
        ) {
          setAcceptedCounter(success?.data?.acceptedCounter);
          setIsCreditAuthorizationDialogOpen(true);
          onOpenChange(false);
        }
        if (
          success?.data?.companyType === "Hiring Company" &&
          success?.data?.acceptedCounter === 2
        ) {
          setAcceptedCounter(success?.data?.acceptedCounter);
          setIsCreditAuthorizationDialogOpen(true);
          onOpenChange(false);
        }
      } else if (
        clientinfo?.country != "Philippines" &&
        clientinfo?.clientUploads.length == success?.data?.acceptedCounter
      ) {
        setAcceptedCounter(success?.data?.acceptedCounter);
        setIsCreditAuthorizationDialogOpen(true);
        onOpenChange(false);
      }

      await queryClient.invalidateQueries({
        queryKey: ["unverifiedClientData"],
      });
      await queryClient.refetchQueries({
        queryKey: ["unverifiedClientData"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["uploadedDocuments", clientId],
      });

      await queryClient.refetchQueries({
        queryKey: ["uploadedDocuments"],
      });
    },
    onError: (error: any) => {
      toast.dismiss("update-document");
      toast.error(
        error?.response?.data?.message || "Failed to update document status."
      );
    },
  });
  const updateMutation2 = useMutation({
    onMutate: () => {
      toast.loading("Updating status...", { id: "update-status" });
    },
    mutationFn: ({ status, id }: { status: boolean; id: string }) =>
      approvedRejectForAbroad(status, id),
    onSuccess: (success: any) => {
      // console.log(success.data);
      queryClient.invalidateQueries({
        queryKey: ["unverifiedClientData"],
      });
      queryClient.refetchQueries({
        queryKey: ["unverifiedClientData"],
      });

      toast.dismiss("update-status");
      toast.success(success?.message);
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.dismiss("update-status");
      toast.error(error?.response?.data?.message || "Failed to update access.");
      onOpenChange(false);
    },
  });
  const handleDocumentStatusSubmit = (
    id: number,
    data: { documentStatus: number }
  ) => {
    updateMutation.mutate({
      id,
      documentStatus: data.documentStatus,
      clientId: clientId,
    });
  };
  const handleUpdateStatus = async (status: boolean) => {
    const isConfirmed = await confirmSubmission();
    if (isConfirmed) {
      updateMutation2.mutate({ status, id: clientId });
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 w-full max-w-3xl rounded bg-background shadow-sm border">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Client Verification
            </DialogTitle>
          </DialogHeader>
          {isLoading ? (
            <div className="text-center text-sm text-muted-foreground">
              Loading...
            </div>
          ) : clientinfo ? (
            <div className="space-y-6">
              {/* Client Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left Column */}
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Company Name:
                    </span>
                    <span className="ml-1 text-sm text-foreground">
                      {clientinfo.companyName}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Representative:
                    </span>
                    <span className="ml-1 text-sm text-foreground">
                      {clientinfo.personInCharge}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Industry:
                    </span>
                    <span className="ml-1 text-sm text-foreground">
                      {clientinfo.industry}
                    </span>
                  </div>
                </div>
                {/* Right Column */}
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Email:
                    </span>
                    <span className="ml-1 text-sm text-foreground">
                      {clientinfo.companyEmail}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Account Status:
                    </span>
                    <span className="ml-1 text-sm text-foreground">
                      {clientinfo.verifiedStatus}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-muted-foreground">
                      Phone Number:
                    </span>
                    <span className="ml-1 text-sm text-foreground">
                      {clientinfo.phoneNumber}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Documents Section */}
              <div className="space-y-4">
                <DialogTitle className="text-xl font-bold">
                  List Of Uploaded Documents
                </DialogTitle>
                {clientinfo && clientinfo.clientUploads.length !== 0 ? (
                  clientinfo.clientUploads.map((upload: IClientUpload) => (
                    <div key={upload.id}>
                      <DocumentStatusForm
                        upload={upload}
                        onSubmitStatus={handleDocumentStatusSubmit}
                        isPending={updateMutation.isPending}
                      />
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-muted-foreground italic">
                    No documents uploaded.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center text-sm text-muted-foreground">
              No client information available.
            </div>
          )}
        </DialogContent>
      </Dialog>
      {(acceptedCounter == 2 || acceptedCounter == 3) && (
        <UpdateAuthorizationDialog
          isOpen={isCreditAuthorizationDialogOpen}
          onOpenChange={setIsCreditAuthorizationDialogOpen}
          userId={clientId}
        />
      )}

      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description={
            status == true
              ? `Are you sure you want to approve this client?`
              : `Are you sure you want to reject this client? `
          }
          variantType="default"
        />
      )}
    </>
  );
};

export default VerifyClientInfo;
