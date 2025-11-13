import AdvertiseWithUs from "@/applicants/pages/AdvertiseWithUs/AdvertiseWithUs";
import GetAQuoteFormDialogClient from "@/client/shared/GetAQuoteFormDialogClient";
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
  const navigate = useNavigate();

  return (
    <div>
      {" "}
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
            You do not have enough job ads credits.
          </AlertDialogDescription>
          <AlertDialogDescription className="text-center mt-3">
            <Button
              onClick={() => {
                navigate("/client/buy-credits");
                getAQouteFormDialog(true);
              }}
            >
              Buy Credits
            </Button>
          </AlertDialogDescription>
          <AlertDialogDescription className="flex justify-center text-center mt-4">
            to Continue Posting Job Advertisement
          </AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default InsufficientCreditDialog;
