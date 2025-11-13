//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Jason Labenia
//[Recent]
//--Date: 2025-09-15
//--Name: Jason Labenia
//--Purpose
//Change note(version):
//--0.0[25-09-15];

import { Textarea } from "@/components/ui/textarea";
import { ISendScoutRequest } from "@/models/clientModels/ScoutApplicant/IScoutApplicantRequest";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { Paperclip, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AxiosError, AxiosResponse } from "axios";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  applicantId: string[];
  applicantCount: number;
};

const SendScoutMessageDialog = ({
  isOpen,
  onOpenChange,
  applicantId,
  applicantCount,
}: Props) => {
  const [subject, setSubject] = useState<string>("Scout Message");
  const [message, setMessage] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  console.log("applicantId", applicantId);
  const handleSendEmail = () => {
    if (!subject || !message) {
      toast.error("Missing required fields");
      return;
    }

    const SendEmailApplicant: ISendScoutRequest = {
      Ids: applicantId,
      Subject: subject,
      Message: message,
      Attachment: uploadedFile,
    };
    //console.log(SendEmailApplicant);
    mutation.mutate(SendEmailApplicant);
  };
  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Sending email... Please wait", { id: "sending-email" });
    },
    mutationFn: _scoutApplicantService.sendScoutRequest,
    onSuccess: async (response: AxiosResponse) => {
      toast.dismiss("sending-email");
      toast.success(
        "Email successfully sent! Your scouting process is in motion."
      );
      onOpenChange(false);
    },
    onError: (error: AxiosError) => {
      toast.dismiss("sending-email");
      if (error.response?.status === 400) {
        toast.warning(
          error.response?.data || "Invalid request. Please try again."
        );
      } else if (error.response?.status === 500) {
        toast.error("Something went wrong, please try again later.");
      }
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Send Scouting Email and Message to Applicant</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          <span className="text-foreground font-semibold">
            {applicantCount} candidate{applicantCount === 1 ? " " : "s "}
          </span>{" "}
          will receive your message both in their email and in the system
        </DialogDescription>
        {/* Email Form */}
        <form className="space-y-4 text-foreground">
          {/* Recipient's Email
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
              placeholder="Email is provided"
              readOnly
              className="mt-1 p-2 border rounded cursor-not-allowed"
            />
          </div> */}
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
              defaultValue="Scout Message"
              onChange={(e) => setSubject(e.target.value)}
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
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {/* Attachment Body */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <Paperclip className="w-4 h-4 text-muted-foreground" />
              <Label
                htmlFor="message"
                className="text-sm font-medium text-muted-foreground"
              >
                Attachment (optional):
              </Label>
            </div>

            <Input
              type="file"
              onChange={(e) => {
                if (e.target.files) {
                  setUploadedFile(e.target.files[0]);
                }
              }}
            />
          </div>

          <div className="flex justify-end space-x-2 mt-4">
            <Button
              variant="default"
              onClick={(e) => {
                e.preventDefault();
                handleSendEmail();
                /* Logic to send email */
                // setIsAlertConfirmationOpen(true);
                //onOpenChange(false);
              }}
            >
              <Mail size={18} className="mr-2" />
              Send Email
            </Button>
            {/* Alert Dialog Confirmation */}
            <Button
              variant="outline"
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
  );
};

export default SendScoutMessageDialog;
