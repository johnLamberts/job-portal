import { createPortal } from "react-dom";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";
import { useLocation } from "react-router-dom";

interface ConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (confirmed: boolean) => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variantType?:
    | "destructive"
    | "link"
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | null
    | undefined;
}

const ConfirmationDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  variantType = "destructive",
}: ConfirmationDialogProps) => {
  const handleConfirm = () => {
    onConfirm(true);
    onOpenChange(false);
  };
  const [isAgreed, setIsAgreed] = useState(false);
  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const location = useLocation();
  const isBuyCredits = location.pathname.includes("/client/buy-credits");

  const dialog = (
    <>
      <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
        <AlertDialogContent
          onOpenAutoFocus={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>
              {description}
              {isAgreed && (
                <div className="flex items-start space-x-1 mt-4 text-[12px]">
                  <input
                    type="checkbox"
                    className="mt-1 accent-blue-700"
                    disabled={!isAgreed}
                    checked={isAgreed}
                    onChange={(e) => {
                      setIsAgreed(e.target.checked);
                    }}
                    required
                  />
                  <div>
                    <div>
                      By posting this banner ad, you are confirming that you
                      have read, understood, and agreed to{" "}
                      <button
                        className="text-blue-700 underline cursor-pointer"
                        translate="no"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setisTermsAndConditionsOpen(true);
                        }}
                      >
                        Terms & Conditions
                      </button>{" "}
                      in posting banner advertisement.
                    </div>
                  </div>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => onOpenChange(false)}>
              {cancelLabel}
            </AlertDialogCancel>
            <Button
              variant={variantType}
              onClick={handleConfirm}
              disabled={!isAgreed && isBuyCredits}
            >
              {confirmLabel}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Free Trial"
          isAgreed={setIsAgreed}
        />
      )}
    </>
  );
  return createPortal(dialog, document.body);
};

export default ConfirmationDialog;
