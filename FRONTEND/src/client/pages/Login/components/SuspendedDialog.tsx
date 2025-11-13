import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Dialog } from "@radix-ui/react-dialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const SuspendedDialog = ({ isOpen, onOpenChange }: Props) => {
  const handleClose = (open: boolean) => {
    onOpenChange(open);
  };
  return (
    <>
      <Dialog open={isOpen}>
        <DialogContent
          className="max-w-[50%] !gap-0 overflow-auto"
          onClose={() => {
            onOpenChange(false);
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-4xl text-center text-red-500">
              ACCOUNT SUSPENDED
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center">
            <img src="/images/Gimmy.png" alt="Gimmy" />
            <div className="text-center">
              <b>Your account has been temporarily suspended.</b>
              <br />
              <br />
              We’ve detected activity that violates our Terms of Service or
              Advertising Policy. To resolve this issue or appeal your
              suspension, please contact our support team. <br />
              📩 Email:{" "}
              <b>
                <a
                  href="mailto:advertising@bilingual.com"
                  className="underline text-blue-400"
                >
                  advertising@bilingual.com
                </a>{" "}
              </b>
              <br />
              <br />
              <i>
                We’ll review your case and get back to you as soon as possible.
              </i>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SuspendedDialog;
