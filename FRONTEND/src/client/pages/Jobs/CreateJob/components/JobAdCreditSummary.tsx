import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { _creditService } from "@/services/client/Credit/CreditService";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import moment from "moment";
import { toast } from "sonner";

import InsufficientCreditDialog from "../../components/InsufficientCreditDialog";
import GetAQuoteFormDialogClient from "@/client/shared/GetAQuoteFormDialogClient";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";

type Props = {
  selectedMonth: number | null;
  onClickPreviousPage: () => void;
  onProceedPosting: (selectedMonth: number) => void;
  onSelectMonth: (selectedMonth: number) => void;
  isMutationPending: boolean;
};

const JobAdCreditSummary = ({
  selectedMonth,
  onSelectMonth,
  onClickPreviousPage,
  onProceedPosting,
  isMutationPending,
}: Props) => {
  const [jobAdCredits, setJobAdCredits] = useState<number>(0);
  // const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [expirationDate, setExpirationDate] = useState<string | null>(null);
  const [isInsufficientCreditDialogOpen, setIsInsufficientCreditDialogOpen] =
    useState(false);
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);

  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const [getAQouteFormDialog, setGetAQouteFormDialog] = useState(false);
  const {
    data: activeCredits,
    isLoading,
    error,
  } = useQuery({
    queryFn: _creditService.getActiveCredits,
    queryKey: ["activeCredits"],
  });
  const handleDialog = (stat: boolean) => {
    setGetAQouteFormDialog(stat);
    onClickPreviousPage();
  };

  useEffect(() => {
    if (activeCredits) {
      let totalActiveJobAdCredits = 0;
      let jobAdExpirationDate: string | null = null;

      activeCredits.forEach((credit) => {
        // get the totalJobAdCredits
        totalActiveJobAdCredits +=
          credit.jobAdCredits - credit.consumedJobAdCredits;

        // get the job ad credit expiration (FIFO)
        if (
          jobAdExpirationDate == null &&
          credit.jobAdCredits - credit.consumedJobAdCredits != 0
        ) {
          jobAdExpirationDate = credit.endDate;
        }
      });

      setJobAdCredits(totalActiveJobAdCredits);
      setExpirationDate(jobAdExpirationDate);

      if (totalActiveJobAdCredits == 0) {
        setIsInsufficientCreditDialogOpen(true);
      }

      // find the credit record to be deducted
    }
  }, [activeCredits]);

  useEffect(() => {
    if (jobAdCredits && selectedMonth && selectedMonth > jobAdCredits) {
      //toast.warning("Not enough credits. Please select another");
      //setIsInsufficientCreditDialogOpen(true);
    }
  }, [jobAdCredits, selectedMonth]);

  const getRemainingCreditsAfterPosting = () => {
    if (selectedMonth != null && selectedMonth > jobAdCredits) {
      return "Not enough credits";
    } else {
      const remainingCredits =
        selectedMonth != null ? jobAdCredits - selectedMonth : jobAdCredits;
      return remainingCredits;
    }
  };

  return (
    <div>
      <CardHeader>
        <CardTitle className="text-xl">Job Ad Credit Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3 items-center">
          <div className="">
            <CardDescription className="text-base font-semibold">
              Current Job Ad Credits
            </CardDescription>
          </div>
          <div className="">
            <CardDescription className="text-base font-semibold">
              {jobAdCredits}
            </CardDescription>
          </div>
        </div>

        {jobAdCredits != 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 items-center">
              <CardDescription className="text-base font-semibold">
                Select Month Validity
              </CardDescription>

              <Select
                value={selectedMonth?.toString()}
                onValueChange={(val) => {
                  onSelectMonth(Number(val));
                }}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder="Select month validity"
                    className="w-[300px]"
                  />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="1">1 month</SelectItem>
                  <SelectItem value="3">3 months</SelectItem>
                  <SelectItem value="6">6 months</SelectItem>
                  <SelectItem value="12">12 months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedMonth != null && (
              <div className="grid grid-cols-2 gap-3 items-center">
                <div className="">
                  <CardDescription className="text-base font-semibold">
                    Visibile until{" "}
                    <span className="text-sm text-gray-500">
                      <small>(Expiration Date)</small>
                    </span>
                  </CardDescription>
                </div>
                <div className="">
                  <CardDescription className="text-base font-semibold">
                    {selectedMonth != null
                      ? moment().add(selectedMonth, "months").calendar()
                      : "-"}
                  </CardDescription>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 items-center">
              <div className="">
                <CardDescription className="text-base font-semibold">
                  Posting Deduction
                </CardDescription>
              </div>
              <div className="">
                <CardDescription className="text-base font-semibold">
                  {selectedMonth}
                </CardDescription>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-2">
              <div className="">
                <CardDescription className="text-base font-semibold">
                  Remaining Credits after Posting
                </CardDescription>
              </div>
              <div className="">
                <CardDescription className="text-base font-semibold">
                  {getRemainingCreditsAfterPosting()}
                </CardDescription>
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="checkbox"
            className="w-5 h-5"
            disabled={!isTermsAndCondition}
            checked={isTermsAndCondition}
            onChange={(e) => {
              setisTermsAndCondition(e.target.checked);
            }}
          />{" "}
          <div className="text-sm">
            By posting this job ad, you are confirming that you have read,
            understood, and agreed to{" "}
            <button
              className="text-blue-700 underline"
              onClick={(e) => {
                e.preventDefault();
                setisTermsAndConditionsOpen(true);
              }}
            >
              Terms & Conditions
            </button>{" "}
            including in posting job advertisement.
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => {
            onClickPreviousPage();
            // setCurrentPage((prev) => prev - 1);
          }}
        >
          <ChevronLeft /> Back to Job Posting Preview
        </Button>
        <Button
          onClick={() => {
            if (jobAdCredits < Number(selectedMonth)) {
              setIsInsufficientCreditDialogOpen(true);
            } else {
              onProceedPosting(selectedMonth || 0);
            }
          }}
          disabled={
            isMutationPending ||
            (selectedMonth != null && selectedMonth > jobAdCredits) ||
            !selectedMonth ||
            !isTermsAndCondition
          }
        >
          Proceed <Spinner className="text-white" show={isMutationPending} />{" "}
          {!isMutationPending && <ChevronRight />}
        </Button>
      </CardFooter>

      {isInsufficientCreditDialogOpen && (
        <InsufficientCreditDialog
          isOpen={isInsufficientCreditDialogOpen}
          onOpenChange={(open) => {
            setIsInsufficientCreditDialogOpen(open);
          }}
          getAQouteFormDialog={(open) => {
            setGetAQouteFormDialog(open);
            if (!open && jobAdCredits <= 0) {
              onClickPreviousPage();
            }
          }}
        />
      )}
      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Job Ads"
          isAgreed={setisTermsAndCondition}
        />
      )}
    </div>
  );
};

export default JobAdCreditSummary;
