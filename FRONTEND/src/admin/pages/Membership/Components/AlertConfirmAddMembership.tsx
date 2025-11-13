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

interface AlertConfirmAddMembershipProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (confirmed: boolean) => void; // Accepts a callback
  CompanyName: string;
}
const AlertConfirmAddMembership = ({
  isOpen,
  onOpenChange,
  onConfirm,
  CompanyName,
}: AlertConfirmAddMembershipProps) => {
  const handleConfirm = () => {
    onConfirm(true); // Pass true when confirmed
    onOpenChange(false); // Close the dialog
  };
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-white border border-green-200">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center text-lg italic text-green-800">
            Are you sure you want to add membership to
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="border rounded-lg p-4 bg-green-100 text-center text-green-700 font-bold text-3xl">
          {CompanyName}
        </div>

        <AlertDialogDescription className="text-center text-lg italic text-gray-700 mt-4">
          Once confirmed, this cannot be retracted. Kindly double-check if all
          the details are correct.
          <br />
          Please click 'Yes' to proceed. Thank you.
        </AlertDialogDescription>

        <AlertDialogFooter className="flex justify-between mt-4">
          <AlertDialogCancel className="bg-gray-100 hover:bg-gray-200 text-gray-800">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={handleConfirm}
          >
            Yes!
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertConfirmAddMembership;
