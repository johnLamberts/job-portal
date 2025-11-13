import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlertDialogTrigger } from "@radix-ui/react-alert-dialog";
import { Mail } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EmailConfirmationDialogModal from "./EmailConfirmationDialogModal";
import { Textarea } from "@/components/ui/textarea";

interface SendNotificationModalDialog {
  clientDocuments: ClientDocument[];
  clientEmail: string | undefined;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ClientDocument {
  id: number;
  type: string;
  fileName: string;
  status: string | null;
  // status: "To Review" | "Accepted" | "Rejected" | null;
}

const SendNotificationModalDialog = ({
  clientDocuments,
  clientEmail,
  isOpen,
  onOpenChange,
}: SendNotificationModalDialog) => {
  const getVerificationMessage = () => {
    const birDoc = clientDocuments.find((doc) => doc.type === "BIR");
    const businessPermitDoc = clientDocuments.find(
      (doc) => doc.type === "Business Permit"
    );

    if (!birDoc || !businessPermitDoc) {
      return "Essential documents (BIR or Business Permit) are missing.";
    }

    if (birDoc.status === "accept" && businessPermitDoc.status === "accept") {
      return "Congratulations, your account has been successfully verified. Both your BIR and Business Permit documents have been accepted.";
    }

    if (birDoc.status === "accept" && businessPermitDoc.status === "reject") {
      return "We regret to inform you that your account verification was unsuccessful. While your BIR document has been accepted, your Business Permit was rejected.";
    }

    if (birDoc.status === "reject" && businessPermitDoc.status === "accept") {
      return "Unfortunately, your account verification was unsuccessful. Although your Business Permit has been accepted, your BIR document was rejected.";
    }

    if (birDoc.status === "reject" && businessPermitDoc.status === "reject") {
      return "We regret to inform you that your account verification was unsuccessful. Both your BIR and Business Permit documents were rejected.";
    }

    return "We could not determine the verification status. Please review the submitted documents.";
  };

  const handleEmailSubmission = () => {
    setIsAlertConfirmationOpen(false);
    onOpenChange(false);
    // onOpenChange(false);
  };

  //Alert Confirmation State
  const [isAlertConfirmationOpen, setIsAlertConfirmationOpen] =
    useState<boolean>(false);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
          <DialogTitle>Send Verification Notification</DialogTitle>

          {/* Email Form */}
          <form className="space-y-4 mt-4 text-foreground">
            {/* Recipient's Email */}
            <div className="flex flex-col">
              <Label
                htmlFor="email"
                className="text-sm font-medium text-muted-foreground"
              >
                To:
              </Label>
              <Input
                id="email"
                type="email"
                value={clientEmail}
                readOnly
                className="mt-1 p-2 border rounded cursor-not-allowed"
              />
            </div>

            {/* Subject Line */}
            <div className="flex flex-col">
              <Label
                htmlFor="subject"
                className="text-sm font-medium text-muted-foreground "
              >
                Subject:
              </Label>
              <Input
                id="subject"
                type="text"
                defaultValue="Verification Status Update"
                className="mt-1 p-2 border rounded bg-transparent"
              />
            </div>

            {/* Message Body */}
            <div className="flex flex-col">
              <Label
                htmlFor="message"
                className="text-sm font-medium text-muted-foreground"
              >
                Message:
              </Label>
              <Textarea
                id="message"
                rows={6}
                className="mt-1 p-2  rounded"
                defaultValue={getVerificationMessage()}
              />
            </div>

            {/* Send and Cancel Buttons */}
            <div className="flex justify-end space-x-2 mt-4">
              <Button
                variant="default"
                onClick={(e) => {
                  e.preventDefault();
                  /* Logic to send email */
                  setIsAlertConfirmationOpen(true);
                }}
              >
                <Mail size={18} className="mr-2" />
                Send Email
              </Button>
              {/* Alert Dialog Confirmation */}
              <Button
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenChange(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <EmailConfirmationDialogModal
        isOpen={isAlertConfirmationOpen}
        onOpenChange={setIsAlertConfirmationOpen}
        onConfirmAction={handleEmailSubmission}
      />
    </>

    // <DialogTitle>Send Email Verification Notification</DialogTitle>
    //         <DialogDescription>{getVerificationMessage()}</DialogDescription>

    //         <textarea className="w-full mt-4 p-2 border border-gray-300 rounded-md" rows={4} defaultValue={getVerificationMessage()} />

    //         <div className="flex justify-end mt-4">
    //             <Button variant="default" onClick={() => { /* Logic to send email */ }}>
    //                 <Mail size={18}/>
    //             Send Notification
    //             </Button>
    //             <Button variant="ghost" onClick={() => onOpenChange(isOpen)} className="ml-2">Cancel</Button>
    //         </div>
  );
};

export default SendNotificationModalDialog;
