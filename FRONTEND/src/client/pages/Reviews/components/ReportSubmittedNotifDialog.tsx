import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
};

const ReportSubmittedNotifDialog = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[700px] flex flex-col gap-y-5">
        <div className="flex justify-center text-center">
          <DialogHeader className="text-lg font-semibold">
            Report Has Been Submitted
          </DialogHeader>
        </div>

        <div className="flex justify-center text-center">
          <DialogDescription className="">
            This review has been reported to{" "}
            <span className="font-semibold"> BILINGUALJOB </span>for further
            evaluation. We will assess the content to determine if it violates
            our community guidelines. While we may not respond individually to
            each report, your feedback is essential in helping us maintain a
            safe and respectful environment for all.
          </DialogDescription>
        </div>

        <div className="flex justify-center">
          <Button className="w-[40%]" onClick={() => onOpenChange(false)}>
            OK
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportSubmittedNotifDialog;
