import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RootState } from "@/redux/store";
import { getTermsAndConditionsApplicant } from "@/services/common/termsAndConditionsService";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import BasicTextEditor from "./BasicTextEditor/BasicTextEditor";

type TermsAndConditionsProps = {
  label: string;
};
export const TermsAndConditionsDialog = ({
  label,
}: TermsAndConditionsProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const lang = useSelector((state: RootState) => state.siteLanguage);

  const { data: termsAndCondition, isSuccess } = useQuery({
    queryKey: ["applicant-tc", lang.currentLang],
    queryFn: () =>
      getTermsAndConditionsApplicant({ language: lang.currentLang }),
    staleTime: Infinity,
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Link
          to=""
          onClick={(e) => {
            e.preventDefault();
            setIsOpen(true);
          }}
          className="text-blue-400 underline text-sm"
        >
          {label}
        </Link>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className="text-lg font-semibold text-primary">
          Terms and Conditions
        </DialogHeader>
        <ScrollArea viewportRef={null}>
          <div className="max-h-[600px]">
            {isSuccess && !!termsAndCondition.content ? (
              <BasicTextEditor editorVal={termsAndCondition.content} readonly />
            ) : (
              "Terms and Conditions not yet set!"
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
