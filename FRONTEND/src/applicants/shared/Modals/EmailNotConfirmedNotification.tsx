import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { showEmailVerificationModal } from "@/redux/slices/emailConfirmationDialogSlice";
import { hideEmailNotConfirmedNotificationModal } from "@/redux/slices/emailNotConfirmedNotificationSlice";
import { RootState } from "@/redux/store";
import { _applicantAuthService } from "@/services/applicant/AuthService";
import { useMutation } from "@tanstack/react-query";
import { MailWarning, PocketIcon, Send } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

type Props = {};

const EmailNotConfirmedNotificationModal = ({}: Props) => {
  const isOpen = useSelector(
    (state: RootState) => state.emailNotConfirmedNotificationModal.isDisplayed
  );

  const dispatch = useDispatch();

  const handleCloseModal = (val: boolean) => {
    // Close the modal
    if (val == false) {
      dispatch(hideEmailNotConfirmedNotificationModal());
    }
  };

  const emailToVerify = useSelector(
    (state: RootState) => state.emailNotConfirmedNotificationModal.emailToVerify
  );

  const handleResendEmail = () => {
    resendEmailMutation.mutate({ email: emailToVerify });
  };

  const resendEmailMutation = useMutation({
    mutationFn: _applicantAuthService.resendVerificationEmail,
    onSuccess: () => {
      if (emailToVerify) {
        dispatch(
          showEmailVerificationModal({
            title: "",
            message: "",
            emailToVerify: emailToVerify,
          })
        );
      }
    },
  });

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(val) => handleCloseModal(val)}>
        <DialogContent className="md:max-w-lg max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-3">
              <PocketIcon />
              Bilingual Jobs{" "}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-y-5 items-center justify-center">
            <div className="flex flex-col items-center">
              <MailWarning className="text-red-500 w-10 h-10" />
              <h3 className="text-xl font-semibold">Email not confirmed</h3>
            </div>

            <p className="text-base text-center">
              Your email hasn't been confirmed yet. Please check your inbox
              (might be in spam) or resend the confirmation email.
            </p>
            <div className="flex justify-center">
              <Button type="button" onClick={handleResendEmail}>
                Resend Email <Send />{" "}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EmailNotConfirmedNotificationModal;
