import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { hideEmailNotConfirmedNotificationModal } from "@/redux/slices/emailNotConfirmedNotificationSlice";
import { RootState } from "@/redux/store";
import { useMutation } from "@tanstack/react-query";
import { MailWarning, PocketIcon, Send } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { resendEmailVerification } from "@/services/client/clientRegistration";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  emailToVerify: string | null;
  onResendEmail: () => void;
};

const ClientEmailNotConfirmedNotificationModal = ({
  isOpen,
  onOpenChange,
  emailToVerify,
  onResendEmail,
}: Props) => {
  const dispatch = useDispatch();

  const [
    isClientEmailVerificationModalOpen,
    setIsClientEmailVerificationModalOpen,
  ] = useState(false);

  const handleCloseModal = (val: boolean) => {
    // Close the modal
    if (val == false) {
      dispatch(hideEmailNotConfirmedNotificationModal());
    }
  };

  const userRole = useSelector((state: RootState) => state.auth.role);

  const handleResendEmail = () => {
    if (emailToVerify) {
      resendEmailMutation.mutate({ emailToVerify: emailToVerify });
      onResendEmail();
    }
  };

  const resendEmailMutation = useMutation({
    mutationFn: resendEmailVerification,
    onSuccess: () => {
      if (emailToVerify) {
        setIsClientEmailVerificationModalOpen(true);
      }
    },
  });

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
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

export default ClientEmailNotConfirmedNotificationModal;
