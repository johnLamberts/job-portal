import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IScoutApplicantSendEmail } from "@/models/clientModels/ScoutApplicant/IScoutApplicantRequest";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import { DialogDescription } from "@radix-ui/react-dialog";
import { useMutation } from "@tanstack/react-query";
import { Mail, Paperclip } from "lucide-react";
import { useState } from "react";
import Editor, { ContentEditableEvent } from "react-simple-wysiwyg";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { useParams } from "react-router-dom";
import moment from "moment";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  ApplicantId: string[];
  onRemove: () => void;
  applicantCount?: number;
};

const SendEmail = ({
  isOpen,
  onOpenChange,
  ApplicantId,
  onRemove,
  applicantCount,
}: Props) => {
  const [subject, setSubject] = useState<string>("Scout Message");
  const [message, setMessage] = useState<string>("");
  const [sender, setsender] = useState<string>("");
  const [html, setHtml] = useState("");
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);
  const { jobId } = useParams<{ jobId?: string }>();
  console.log("applicantId", ApplicantId);
  console.log("jobId", jobId);
  function onChange(e: ContentEditableEvent) {
    setHtml(e.target.value);
  }
  const [uploadedFile, setUploadedFile] = useState<File[]>([]);
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);

  const applicantLength = ApplicantId.length;
  const handleSendEmail = () => {
    if (!subject || !html) {
      toast.error("Missing required fields");

      return;
    }

    if (!isTermsAndCondition) {
      toast.error("Please check Terms and Conditions");
      return;
    }

    const SendEmailApplicant: IScoutApplicantSendEmail = {
      ApplicantId: ApplicantId,
      Subject: subject,
      Message: html,
      Attachment: uploadedFile,
      ScheduledEmail: scheduledEmailUtc, // Use null instead of empty string
      JobId: jobId,
    };
    mutation.mutate(SendEmailApplicant);
  };

  let scheduledEmailUtc: string | null = null;
  if (date && time) {
    // Combine date and time as local
    const localDateTime = moment(`${date}T${time}`);
    console.log("localDateTime", localDateTime);
    // Convert to UTC ISO string
    scheduledEmailUtc = localDateTime.utc().format(); // e.g., 2025-10-21T10:00:00Z
    console.log("scheduledEmailUtc", scheduledEmailUtc);
  }

  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Sending email... Please wait", { id: "email" });
    },
    mutationFn: _scoutApplicantService.scoutApplicant,
    onSuccess: async (response) => {
      toast.dismiss("email");

      /*should be server side*/
      // const info = response.info;
      // const message = response.message;
      // SignalRService.startConnection("send-message", "applicant").then(() => {
      //   SignalRService.connectChannel(info.receiverCode);
      //   SignalRService.sendMessage(
      //     "SendMessageToNewUser",
      //     info.receiverCode,
      //     JSON.stringify({
      //       info: info,
      //       message: message,
      //     })
      //   );
      // });
      // SignalRService.startConnection("send-message", "applicant").then(() => {
      //   SignalRService.connectToUser("myChannel", info.receiverCode);
      //   SignalRService.sendMessage(
      //     "SendMessageToNewUser",
      //     info.receiverCode,
      //     JSON.stringify({
      //       info: info,
      //       message: message,
      //     })
      //   );
      // });
      toast.success(
        "Email successfully sent! Your scouting process is in motion."
      );
      onRemove();
      onOpenChange(false);
    },
    onError: (error: AxiosError) => {
      toast.dismiss("email");
      toast.error(`Error occured: ${error.response?.data}`);
    },
  });

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
          <DialogTitle>
            Send Scouting Email and Message to Applicant
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            <span className="text-foreground font-semibold">
              {applicantLength}{" "}
              {applicantLength === 1 ? "applicant" : "applicants"}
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
              <div>
                <Editor
                  containerProps={{
                    style: {
                      resize: "vertical",
                      height: "190px",
                      overflow: "auto", // Enables scrolling
                      minHeight: "190px", // Ensures it doesn't shrink below this height
                    },
                  }}
                  value={html}
                  onChange={onChange}
                  onPaste={(e) => {
                    const clipboardItems = Array.from(
                      e.clipboardData?.items ?? []
                    );
                    const hasImageFile = clipboardItems.some((item) =>
                      item.type.startsWith("image/")
                    );
                    const html = e.clipboardData?.getData("text/html") || "";
                    const hasImageTag =
                      /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(html);

                    if (hasImageFile || hasImageTag) {
                      e.preventDefault();
                      toast.info("Pasting images is not allowed!");
                    }
                  }}
                />
              </div>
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
                multiple // This allows selecting multiple files
                onChange={(e) => {
                  if (e.target.files) {
                    // Convert FileList to array and update state
                    setUploadedFile(Array.from(e.target.files));
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="start_date"
                  className="text-sm font-medium text-muted-foreground"
                >
                  Resend Schedule Plan
                </Label>
                <Input
                  type="date"
                  onChange={(e) => setDate(e.target.value)}
                  className="display"
                  style={{ display: "block" }}
                  id="start_date"
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label
                  htmlFor="time"
                  className="text-sm font-medium text-muted-foreground"
                >
                  Time
                </Label>
                <Input
                  type="time"
                  onChange={(e) => setTime(e.target.value)}
                  className="display"
                  style={{ display: "block" }}
                  id="time"
                />
              </div>
            </div>

            <div className="flex gap-2 text-sm">
              <input
                type="checkbox"
                className="w-5 h-5"
                disabled={!isTermsAndCondition}
                checked={isTermsAndCondition}
                onChange={(e) => {
                  setisTermsAndCondition(e.target.checked);
                }}
              />{" "}
              <div>
                By sending scout emails, you are confirming that you have read,
                understood, and agreed to{" "}
                <button
                  className="text-blue-700 underline"
                  onClick={(e) => {
                    e.preventDefault();
                    setisTermsAndConditionsOpen(true);
                  }}
                >
                  Terms & Conditions
                </button>{" "}
                including in scouting applicants.
              </div>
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
                disabled={!isTermsAndCondition || mutation.isPending}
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
      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Scout Email"
          isAgreed={setisTermsAndCondition}
        />
      )}
    </>
  );
};

export default SendEmail;
