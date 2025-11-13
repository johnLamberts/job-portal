import CompanyAccountClassification from "@/client/pages/Register/CompanyAccountClassification";
import ClientEmailNotConfirmedNotificationModal from "@/client/shared/Modals/ClientEmailNotConfirmedNotification";
import ClientEmailVerificationModalDialog from "@/client/shared/Modals/ClientEmailVerificationModalDialog";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { hideClientRegisterDialog, showClientRegisterDialog } from "@/redux/slices/clientRegisterDialogSlice";

import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";
import { displayRegisterModal } from "@/redux/slices/registerModalDialogSlice";
import { RootState } from "@/redux/store";
import { CardContent } from "@mui/material";
import { PocketIcon, UserCheck, User, Building2 } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  action: "login" | "register";
};

const SelectUserTypeDialog = ({ isOpen, onOpenChange, action }: Props) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [emailToVerify, setEmailToVerify] = useState<string | null>(null);
  const [isEmailNotConfirmedNotifModalOpen, setIsEmailNotConfirmedNotifModalOpen] =
    useState(false);
  const [isClientEmailVerificationModalOpen, setIsClientEmailVerificationModalOpen] =
    useState(false);

  const showClassification = useSelector(
    (state: RootState) => state.clientRegisterDialogModal.isDisplayed
  );

  // 🧩 Applicant
  const handleSelectAsApplicant = () => {
    if (action === "login") {
      onOpenChange(false); // close selector
      dispatch(displayLoginModal()); // open applicant login dialog
    } else {
      onOpenChange(false);
      dispatch(displayRegisterModal()); // open applicant register dialog
    }
  };

  // 🏢 Employer
  const handleSelectAsEmployer = () => {
    onOpenChange(false);
    if (action === "login") {
      navigate("/client/login"); // go to employer login PAGE
    } else {
      dispatch(showClientRegisterDialog()); // show employer register classification dialog
    }
  };

  // 📧 Email verification helpers
  const handleShowEmailNotConfirmedNotifModal = (email: string) => {
    dispatch(hideClientRegisterDialog());
    setIsEmailNotConfirmedNotifModalOpen(true);
    setEmailToVerify(email);
  };

  const handleOnResendEmail = () => {
    setIsEmailNotConfirmedNotifModalOpen(false);
    setIsClientEmailVerificationModalOpen(true);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-sm md:max-w-md rounded-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-3">
              <PocketIcon />
              Bilingual Jobs
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-y-7 items-center justify-center">
            <div className="flex flex-col items-center">
              <UserCheck className="text-primary w-8 h-8 md:w-10 md:h-10" />
              <h3 className="text-lg md:text-xl font-semibold">
                <span className="capitalize">{action}</span> as
              </h3>
            </div>

            <div className="flex items-center gap-x-5">
              {/* 🧍 Applicant */}
              <Card
                onClick={handleSelectAsApplicant}
                className="w-[110px] md:w-[150px] cursor-pointer hover:shadow-sm hover:border-primary hover:shadow-primary transition"
              >
                <CardContent className="flex flex-col items-center gap-y-5">
                  <User className="w-8 h-8" />
                  <p className="text-lg font-semibold">Applicant</p>
                </CardContent>
              </Card>

              {/* 🏢 Employer */}
              <Card
                onClick={handleSelectAsEmployer}
                className="w-[110px] md:w-[150px] cursor-pointer hover:shadow-sm hover:border-primary hover:shadow-primary transition"
              >
                <CardContent className="flex flex-col items-center gap-y-5">
                  <Building2 className="w-8 h-8" />
                  <p className="text-lg font-semibold">Employer</p>
                </CardContent>
              </Card>
            </div>

            <p className="italic text-sm">Please select</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Employer register classification */}
      <CompanyAccountClassification
        isOpen={showClassification}
        onOpenChange={(val) =>
          val
            ? dispatch(showClientRegisterDialog())
            : dispatch(hideClientRegisterDialog())
        }
        onShowEmailNotConfirmedNotifModal={handleShowEmailNotConfirmedNotifModal}
      />

      {/* Email confirmation dialogs */}
      <ClientEmailNotConfirmedNotificationModal
        isOpen={isEmailNotConfirmedNotifModalOpen}
        onOpenChange={setIsEmailNotConfirmedNotifModalOpen}
        emailToVerify={emailToVerify}
        onResendEmail={handleOnResendEmail}
      />

      <ClientEmailVerificationModalDialog
        isOpen={isClientEmailVerificationModalOpen}
        onOpenChange={setIsClientEmailVerificationModalOpen}
        emailToVerify={emailToVerify}
      />
    </>
  );
};

export default SelectUserTypeDialog;
