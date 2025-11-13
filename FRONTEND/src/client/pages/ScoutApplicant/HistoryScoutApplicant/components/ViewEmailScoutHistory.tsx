import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Paperclip, Download, Send } from "lucide-react";
import {
  IscoutHistoryDownloadFiles,
  IScoutHistoryFiles,
} from "@/models/clientModels/ScoutApplicant/ScoutHistory/IScoutHistoryResponse";
import { useMutation } from "@tanstack/react-query";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import { toast } from "sonner";
import moment from "moment";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { AxiosError } from "axios";

interface Attachment {
  id: string;
  name: string;
  size: string;
  type: string;
}

interface EmailPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject?: string;
  message?: string;
  scheduledEmail?: Date;
  attachments?: IScoutHistoryFiles[];
  applicantId?: string;
  historyId?: number;
  responseStatus: string | number;
}

export function EmailPreviewDialog({
  open,
  onOpenChange,
  subject,
  message,
  scheduledEmail,
  attachments,
  applicantId,
  historyId,
  responseStatus,
}: EmailPreviewDialogProps) {
  console.log("scheduledEmail", scheduledEmail);
  console.log("historyId", historyId);
  const [scheduledDateTime, setScheduledDateTime] = useState<string | null>(
    null
  );
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  console.log("applicantId", applicantId);
  useEffect(() => {
    // Only set if scheduledEmail exists AND the user hasn't already modified fields
    if (scheduledEmail && !date && !time) {
      const local = moment(scheduledEmail).local();
      setDate(local.format("YYYY-MM-DD"));
      setTime(local.format("HH:mm"));
    }
  }, [scheduledEmail]);
  const donloadAttachmentMutation = useMutation({
    onMutate: () => {
      toast.loading("Downloading file", { id: "download-file" });
    },
    mutationFn: _scoutApplicantService.downloadScoutHistoryAttachment,
    onSuccess: (data) => {
      toast.success("Attachment downloaded successfully");
    },
    onError: (error: any) => {
      toast.error(error.response.data.message ?? error);
    },
    onSettled: () => {
      toast.dismiss("download-file");
    },
  });

  const handleDownloadAttachment = (attachmentId: number) => {
    const attachmentDownload: IscoutHistoryDownloadFiles = {
      id: attachmentId,
    };
    donloadAttachmentMutation.mutate(attachmentDownload);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    const currentTime = moment(scheduledEmail).format("HH:mm:ss");
    setScheduledDateTime(moment(`${newDate}T${currentTime}`).toISOString());
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value;
    const currentDate = moment(scheduledEmail).format("YYYY-MM-DD");
    setScheduledDateTime(moment(`${currentDate}T${newTime}`).toISOString());
  };
  let utcString: string | null = null;
  if (date && time) {
    const localDateTime = new Date(`${date}T${time}:00`);
    console.log("localDateTime", localDateTime);
    // ✅ Convert to UTC string
    utcString = localDateTime.toISOString();
    console.log("utcString", localDateTime);
  }

  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Updating resend schedule... Please wait", { id: "email" });
    },
    mutationFn: async (payload: {
      scheduledDateTime: string | null;
      historyId: number;
    }) =>
      _scoutApplicantService.updateResendSchedule(
        payload.scheduledDateTime,
        payload.historyId
      ),
    onSuccess: async (response) => {
      toast.dismiss("email");
      // const info = response.info;
      // const message = response.message;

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

      onOpenChange(false);
    },
    onError: (error: AxiosError) => {
      toast.dismiss("email");
      console.log(error.response?.data);
      toast.error(`Cannot update resend schedule. Please try again later`);
    },
  });

  const handleSendEmail = () => {
    if (!subject || !message) {
      toast.error("Missing required fields");
      return;
    }
    console.log("applicantId", applicantId);

    mutation.mutate({ scheduledDateTime: utcString, historyId });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Email Preview</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Email Subject */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Subject
            </h3>
            <div className="rounded-md border px-4 py-3 font-medium">
              {subject}
            </div>
          </div>

          {/* Email Message - Now scrollable */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Message
            </h3>
            <div
              className="rounded-md border px-4 py-3 max-h-[300px] overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: message ?? "" }}
            />
          </div>

          {/* Attachments */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Attachments ({attachments?.length ?? 0})
            </h3>
            {(attachments?.length ?? 0) > 0 && (
              <div className="space-y-2">
                {attachments?.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="flex items-center justify-between rounded-md border px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{attachment.file}</p>
                        <p className="text-sm text-muted-foreground">
                          {attachment.fileSize} • {attachment.fileType}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        handleDownloadAttachment(attachment.id);
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              Resend Schedule
            </h3>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  disabled={
                    Boolean(scheduledEmail) || responseStatus == "Interested"
                  }
                  type="date"
                  className="block"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  autoComplete="off"
                />
              </div>

              <div className="flex-1">
                <Input
                  disabled={
                    Boolean(scheduledEmail) || responseStatus == "Interested"
                  }
                  type="time"
                  className="block"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="default"
              disabled={
                mutation.isPending ||
                responseStatus == "Interested" ||
                Boolean(scheduledEmail)
              }
              onClick={() => handleSendEmail()}
            >
              Send <Send />
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default EmailPreviewDialog;
