import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  approvedRejectForAbroad,
  getClientDetailsById,
} from "@/services/admin/AccountVerification/AccountVerification-service";
import { Button } from "@/components/ui/button";
import { z } from "zod";

import { toast } from "sonner";
import UpdateAuthorizationDialog from "../../CreditAuthorization/components/UpdateAuthorizationDialog";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
import { IClientUpload } from "@/models/adminModels/IAccountVerification";
import DocumentStatusForm from "./DocumentStatusForm";
type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  isAbroad: boolean;
};
const ACCEPTED_FILE_TYPE = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "image/jpeg", // .jpg and .jpeg
];
const readableTypes: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    ".docx",
  "image/jpeg": ".jpg/.jpeg",
};

const fileSchema = z
  .custom<FileList>()
  .refine((files) => files?.length > 0, {
    message: "At least one file is required.",
  })
  .refine(
    (files) =>
      Array.from(files || []).every((file) =>
        ACCEPTED_FILE_TYPE.includes(file.type)
      ),
    {
      message: `Only ${ACCEPTED_FILE_TYPE.map(
        (type) => readableTypes[type]
      ).join(", ")} files are allowed.`,
    }
  );

const formSchema = z.object({
  files: z
    .array(fileSchema)
    .min(1, { message: "At least one file is required." }),
});
type FormSchema = z.infer<typeof formSchema>;
const VerifyClientInfoAbroad: React.FC<Props> = ({
  isOpen,
  onOpenChange,
  clientId,
  isAbroad,
}) => {
  const [acceptedCounter, setAcceptedCounter] = useState<number>(0);
  const [isCreditAuthorizationDialogOpen, setIsCreditAuthorizationDialogOpen] =
    useState<boolean>(false);
  const [fileInputs, setFileInputs] = useState<number[]>([0]);
  const [isApprove, setIsApprove] = useState<boolean>(false);
  const [status, setStatus] = useState<boolean>(false);
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const queryClient = useQueryClient();

  const { data: clientinfo, isLoading } = useQuery({
    queryKey: ["uploadedDocuments", clientId],
    queryFn: () => getClientDetailsById(clientId),
    staleTime: 5000,
    enabled: true,
  });

  const updateMutation = useMutation({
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
      setIsDialogOpen(true);
    },
    onError: (error: any) => {
      toast.dismiss("update-status");
      toast.error(error?.response?.data?.message || "Failed to update access.");
      onOpenChange(false);
    },
  });

  const handleUpdateStatus = async (status: boolean) => {
    const isConfirmed = await confirmSubmission();
    if (isConfirmed) {
      updateMutation.mutate({ status, id: clientId });
    }
  };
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

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent
          className="p-6 w-full max-w-3xl rounded bg-background shadow-sm border"
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
          }}
        >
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
                    To verify an abroad client, either click the approve button
                    or by approving documents upload.
                    <div className="flex justify-center">
                      {" "}
                      <br /> <p className="text-red-500">Note:</p> The button
                      below disappears once documents are uploaded.{" "}
                    </div>
                  </div>
                )}
              </div>
              {clientinfo.clientUploads.length == 0 ? (
                <div className="flex gap-2 justify-center">
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      setStatus(true);
                      handleUpdateStatus(true);
                    }}
                    className="w-[200px]"
                  >
                    Approve
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.preventDefault();
                      setStatus(false);
                      handleUpdateStatus(status);
                    }}
                    variant="destructive"
                    className="w-[200px]"
                  >
                    Reject
                  </Button>
                </div>
              ) : (
                ""
              )}
            </div>
          ) : (
            <div className="text-center text-sm text-muted-foreground">
              No client information available.
            </div>
          )}
        </DialogContent>
      </Dialog>
      {isDialogOpen && (
        <UpdateAuthorizationDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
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

export default VerifyClientInfoAbroad;
