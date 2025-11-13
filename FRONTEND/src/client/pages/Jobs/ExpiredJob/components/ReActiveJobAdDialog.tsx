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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { _creditService } from "@/services/client/Credit/CreditService";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  jobIdToReactivate: number;
  onReactivate: (jobId: number, selectedMonths: number) => void;
  isMutationPending: boolean;
};

const ReActiveJobAdDialog = ({
  isOpen,
  jobIdToReactivate,
  onOpenChange,
  onReactivate,
  isMutationPending,
}: Props) => {
  const [totalJobAdCredits, setTotalJobAdCredits] = useState(0);
  const [expirationDate, setExpirationDate] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const {
    data: activeJobAdCredits,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["activeJobAdCredits"],
    queryFn: _creditService.getActiveCredits,
  });

  useEffect(() => {
    if (activeJobAdCredits) {
      let totalActiveJobAdCredits = 0;
      let jobAdExpirationDate: string | null = null;

      activeJobAdCredits.forEach((credit) => {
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

      setTotalJobAdCredits(totalActiveJobAdCredits);
      setExpirationDate(jobAdExpirationDate);
    } else {
      onOpenChange(false);
      return;
    }
  }, [activeJobAdCredits]);

  useEffect(() => {
    if (selectedMonth && selectedMonth > totalJobAdCredits) {
      toast.warning("Not enough credits. Please select another");
    }
  }, [selectedMonth]);

  const getRemainingCredits = (totalJobAdCredits: number) => {
    if (selectedMonth != null) {
      return totalJobAdCredits - selectedMonth;
    }
    return totalJobAdCredits;
  };

  const isRepostDisabled = () => {
    if (selectedMonth != null) {
      return totalJobAdCredits < selectedMonth;
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-[750px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Repost Job Ad</AlertDialogTitle>

          <div className="space-y-5">
            <AlertDialogDescription>
              Do you want to repost this job ad? Reposting will make it visible
              again to job seekers on the portal.
            </AlertDialogDescription>

            {totalJobAdCredits != 0 && (
              <div className="space-y-3">
                <div className="grid grid-cols-[2fr_1fr] gap-3 items-center">
                  <AlertDialogDescription className="text-base font-semibold">
                    Current Active Job Ad Credits
                  </AlertDialogDescription>

                  <AlertDialogDescription className="text-base font-semibold">
                    {totalJobAdCredits}
                  </AlertDialogDescription>
                </div>

                <div className="grid grid-cols-[2fr_1fr] gap-3 items-center">
                  <AlertDialogDescription className="text-base font-semibold">
                    No. of Months Validity{" "}
                  </AlertDialogDescription>

                  <Select
                    value={selectedMonth?.toString()}
                    onValueChange={(val) => setSelectedMonth(Number(val))}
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

                <div className="grid grid-cols-[2fr_1fr] gap-3 items-center">
                  <div className="">
                    <AlertDialogDescription className="text-base font-semibold">
                      Visibile until{" "}
                      <span className="text-sm text-gray-500">
                        <small>(Expiration Date)</small>
                      </span>
                    </AlertDialogDescription>
                  </div>

                  <div className="">
                    <div className="">
                      <AlertDialogDescription className="text-base font-semibold">
                        {selectedMonth != null
                          ? moment().add(selectedMonth, "months").calendar()
                          : "-"}
                      </AlertDialogDescription>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-[2fr_1fr] gap-3 items-center">
                  <div className="">
                    <AlertDialogDescription className="text-base font-semibold">
                      Posting Deduction
                    </AlertDialogDescription>
                  </div>
                  <div className="">
                    <AlertDialogDescription className="text-base font-semibold">
                      {selectedMonth}
                    </AlertDialogDescription>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-[2fr_1fr]">
                  <div className="">
                    <AlertDialogDescription className="text-base font-semibold">
                      Remaining Credits after Posting
                    </AlertDialogDescription>
                  </div>
                  <div className="">
                    {!isRepostDisabled() ? (
                      <AlertDialogDescription className="text-base font-semibold">
                        {getRemainingCredits(totalJobAdCredits)}
                      </AlertDialogDescription>
                    ) : (
                      <AlertDialogDescription className="text-base font-semibold text-destructive">
                        Not enough credits remaining
                      </AlertDialogDescription>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <Button
            variant="default"
            disabled={isRepostDisabled() || isMutationPending}
            onClick={() => {
              onReactivate(jobIdToReactivate, selectedMonth || 0);
            }}
          >
            {isMutationPending ? "Reposting..." : "Repost"}{" "}
            <Spinner show={isMutationPending} className="text-white" />
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ReActiveJobAdDialog;
