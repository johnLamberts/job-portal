//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Jason Labenia
//[Recent]
//--Date: 2025-09-15
//--Name: Jason Labenia
//--Purpose:
//Change note(version):
//--0.0[25-09-15];

import GetAQuoteFormDialogClient from "@/client/shared/GetAQuoteFormDialogClient";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface InsufficientCreditDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  getAQouteFormDialog: (open: boolean) => void;
}
const InsufficientCreditDialog = ({
  isOpen,
  onOpenChange,
  getAQouteFormDialog,
}: InsufficientCreditDialogProps) => {
  const [openGetAQuote, setOpenGetAQuote] = useState<boolean>(false);
  const navigate = useNavigate();
  return (
    <>
      <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
        <AlertDialogContent className="bg-white border border-green-200">
          {/* Close Button */}
          <button
            className="absolute top-1 right-3 text-gray-400 hover:text-gray-600 text-2xl"
            aria-label="Close"
            onClick={() => {
              onOpenChange(false);
              getAQouteFormDialog(false);
            }}
            type="button"
          >
            &times;
          </button>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-5xl italic text-green-800">
              Oops!
            </AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription className="text-center text-3xl italic text-gray-700 mt-2">
            You do not have enough scout email credits.
          </AlertDialogDescription>
          <AlertDialogDescription className="text-center mt-3">
            <Button
              onClick={() => {
                onOpenChange(false);
                getAQouteFormDialog(true);
              }}
            >
              Buy Credits
            </Button>
          </AlertDialogDescription>
          <AlertDialogDescription className="flex justify-center text-center mt-4">
            to Continue Scouting the Best Bilingual Talent
          </AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>
      {openGetAQuote && (
        <GetAQuoteFormDialogClient
          isOpen={openGetAQuote}
          onOpenChange={setOpenGetAQuote}
          modal={true}
        />
      )}
    </>
  );
};

export default InsufficientCreditDialog;
