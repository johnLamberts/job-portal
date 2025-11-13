import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { hideNotificationModal } from "@/redux/slices/notificationModalSlice";
import { RootState } from "@/redux/store";
import { CheckCircle, PocketIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

type Props = {};

const ProfileUpdateNotificationModal = ({}: Props) => {
  const isOpen = useSelector(
    (state: RootState) => state.notificationModal.isDisplayed
  );

  const dispatch = useDispatch();

  const handleCloseModal = (val: boolean) => {
    // Close the modal
    if (val == false) {
      dispatch(hideNotificationModal());
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(val) => handleCloseModal(val)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-3">
              <PocketIcon />
              Bilingual Jobs{" "}
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-y-3 items-center justify-center">
            <div className="flex flex-col items-center">
              <CheckCircle className="text-primary w-10 h-10" />
              <h3 className="text-xl font-semibold">Profile Updated!</h3>
            </div>

            <p className="text-base ">Thank you for providing your details.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProfileUpdateNotificationModal;
