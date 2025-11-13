import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ITermsAndConditionByModuleName } from "@/models/adminModels/ITermsAndConditions";
import { RootState } from "@/redux/store";
import { getTermsAndConditionByModuleName } from "@/services/admin/termsandconditions/termsandcondition-service";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";

const languages = [
  { value: "en", text: "English" },
  { value: "ko", text: "Korean" },
  { value: "zh-CN", text: "Chinese" },
  { value: "ja", text: "Japanese" },
];

type TermsAndConditionProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  moduleName: string;
  isAgreed: (open: boolean) => void;
};

const TermsAndConditionDialog = ({
  isOpen,
  onOpenChange,
  moduleName,
  isAgreed,
}: TermsAndConditionProps) => {
  const lang = useSelector((state: RootState) => state.siteLanguage);
  const [Data, setData] = useState<ITermsAndConditionByModuleName | undefined>(
    undefined
  );
  const googleTranslateElement = document.querySelector(
    ".goog-te-combo"
  ) as HTMLSelectElement;
  //fetching of terms and condition
  const { data } = useQuery<ITermsAndConditionByModuleName | { error: string }>(
    {
      queryKey: ["TermsAndConditions", moduleName, lang],
      queryFn: async () => {
        try {
          const response = await getTermsAndConditionByModuleName({
            moduleName: moduleName,
            language:
              languages.find((l) => l.value.includes(lang.currentLang))?.text ||
              googleTranslateElement.value,
          });

          if (googleTranslateElement) {
            googleTranslateElement.value = lang.currentLang;
            googleTranslateElement.dispatchEvent(new Event("change"));
          }

          setData(response);
          return response;
        } catch (error) {
          // You can also return some default data or handle the error gracefully
          toast.error("Failed to fetch Terms and Conditions");
          onOpenChange(false);
          return { error: "Failed to fetch Terms and Conditions" };
        }
      },
      enabled: !!moduleName,
    }
  );

  return (
    <>
      {Data != undefined && (
        <Dialog open={isOpen}>
          <DialogContent
            onClose={() => {
              onOpenChange(false);
            }}
            className="!h-[95%] overflow-auto max-w-5xl"
          >
            <DialogHeader>
              <span className="text-center text-3xl font-bold">
                Terms and Conditions
              </span>
              <DialogTitle>{Data.title}</DialogTitle>
            </DialogHeader>
            <BasicTextEditor readonly editorVal={Data.content} />
            <DialogFooter>
              <Button
                variant="default"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenChange(false);
                  isAgreed(true);
                }}
              >
                I Agree
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default TermsAndConditionDialog;
