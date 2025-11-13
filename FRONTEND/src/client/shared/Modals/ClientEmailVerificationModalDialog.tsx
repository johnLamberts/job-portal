import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { RootState } from "@/redux/store";
import { Mail, PocketIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { resendEmailVerification } from "@/services/client/clientRegistration";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  emailToVerify: string | null;
};

const ClientEmailVerificationModalDialog = ({
  isOpen,
  onOpenChange,
  emailToVerify,
}: Props) => {
  const [isResendCooldown, setIsResendCooldown] = useState(false);
  const [cooldownCount, setCoolDownCount] = useState(60);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const isDisplayed = useSelector(
    (state: RootState) => state.emailVerificationModal.isDisplayed
  );

  const userRole = useSelector((state: RootState) => state.auth.role);

  const dispatch = useDispatch();

  const handleCloseModal = (val: boolean) => {
    onOpenChange(val);
  };

  const [resendNotifMsg, setResendNotifMsg] = useState("");

  useEffect(() => {
    if (emailToVerify && isOpen && !isResendCooldown) {
      handleCooldown();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [emailToVerify, isOpen]);

  const resendEmailMutation = useMutation({
    mutationFn: resendEmailVerification,
    onSuccess: () => {},
  });

  const handleCooldown = () => {
    // Set cooldown in 60 secs
    setIsResendCooldown(true);
    setCoolDownCount(60);

    if (intervalRef.current) clearInterval(intervalRef.current);

    const interval = setInterval(() => {
      setCoolDownCount((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsResendCooldown(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    if (isResendCooldown) return;

    handleCooldown();

    if (emailToVerify) {
      resendEmailMutation.mutate({ emailToVerify: emailToVerify });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-3">
            <PocketIcon />
            Bilingual Jobs{" "}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-y-3 items-center justify-center">
          <div className="flex flex-col items-center">
            <Mail className="text-primary w-10 h-10" />
            <h3 className="text-xl font-semibold">Email Verification!</h3>
          </div>

          <p className="text-base ">
            Confirmation email has been sent! Please check your inbox or spam
            folder.
          </p>

          {isResendCooldown ? (
            <p className="text-sm text-gray-500">
              You can resend in {cooldownCount} second
              {cooldownCount !== 1 && "s"}.
            </p>
          ) : (
            <Button disabled={isResendCooldown} onClick={handleResend}>
              Resend
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClientEmailVerificationModalDialog;
