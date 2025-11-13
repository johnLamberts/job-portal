import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface AlertConfirmCancelMembershipProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (confirmed: boolean) => void;
  CompanyName: string;
}

const AlertConfirmCancelMembership = ({
  isOpen,
  onOpenChange,
  onConfirm,
  CompanyName,
}: AlertConfirmCancelMembershipProps) => {
  const handleConfirm = () => {
    onConfirm(true); // Pass true when confirmed
    onOpenChange(false); // Close the dialog
  };

  return (
    <>
      <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
        <AlertDialogContent className="bg-white border border-green-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-lg italic text-green-800">
              Confirm Cancellation of Auto-Renewal?
            </AlertDialogTitle>
          </AlertDialogHeader>
          <div className="border rounded-lg p-4 bg-green-100 text-center text-green-700 font-bold text-3xl">
            {CompanyName}
          </div>

          <AlertDialogDescription className="text-center text-lg italic text-gray-700 mt-4">
            Canceling now will disable future automatic payments and renewal for
            this subscription. User's membership will remain active until the
            end of the current paid period.
            <br />
          </AlertDialogDescription>
          <AlertDialogFooter className="flex justify-between mt-4">
            <AlertDialogCancel className="bg-gray-100 hover:bg-gray-200 text-gray-800">
              Back
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleConfirm}
            >
              Proceed
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default AlertConfirmCancelMembership;
