import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { _companyReviewService } from "@/services/applicant/CompanyReviewService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useEffect } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface IReportReviewRequest {
  reviewId: number;
  reason: string;
  descriptionOfReport: string;
}

export interface IReportResponse {
  dateReported: string;
  message: string;
}

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: () => void;
  reviewIdToReport: number | null;
};

const ReportSchema = z.object({
  reason: z
    .string({
      message: "Kindly select from the categories.",
    })
    .min(1, "Kindly justify your reason why you are reporting this review."),
  descriptionOfReport: z
    .string({
      message: "Kindly justify your reason why you are reporting this review.",
    })
    .max(4000, "Sorry, your description is too long."),
});

type ReportFormValue = z.infer<typeof ReportSchema>;

const ReportReviewDialog = ({
  isOpen,
  onOpenChange,
  onSubmit,
  reviewIdToReport,
}: Props) => {
  const form = useForm<ReportFormValue>({
    resolver: zodResolver(ReportSchema),
    defaultValues: {
      reason: undefined, // reason for reporting
      descriptionOfReport: undefined, // description for report
    },
  });

  useEffect(() => {
    form.reset({ reason: undefined });
  }, [reviewIdToReport]);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: _companyReviewService.reportReview,
    onMutate: () => {
      toast.loading("Submitting report...");
    },
    onSuccess: (response) => {
      toast.dismiss();
      toast.success(response.message);

      queryClient.invalidateQueries({ queryKey: ["companyReviews"] });
      queryClient.refetchQueries({ queryKey: ["companyReviews"] });
      onSubmit();
    },
    onError: (error: any) => {
      toast.error(error.response.data);
      form.setError("reason", { message: error.response.data.message });
    },
  });

  const handleSubmitReport = (data: ReportFormValue) => {
    if (reviewIdToReport) {
      const report: IReportReviewRequest = {
        reviewId: reviewIdToReport,
        reason: data.reason,
        descriptionOfReport: data.descriptionOfReport,
      };

      mutation.mutate(report);
      form.reset();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogTitle>Report Review</DialogTitle>
        <DialogDescription>
          Justify your reason for reporting this review. This will be reviewed
          by our moderators.
        </DialogDescription>

        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmitReport)}
            className="flex flex-col gap-y-4"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-[1fr_2fr] items-center gap-3">
                  <Label>
                    Reason for Reporting:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>

                  <Controller
                    name="reason"
                    control={form.control}
                    render={({ field }) => (
                      // <Textarea
                      //   placeholder="Justify your reason here..."
                      //   rows={7}
                      //   value={field.value}
                      //   onChange={field.onChange}
                      // />

                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-[80%]">
                          <SelectValue
                            placeholder="Select a reason"
                            className="bg-white"
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Harassment or Hate Speech">
                            Harassment or Hate Speech
                          </SelectItem>
                          <SelectItem value="Spam or Fake Content">
                            Spam or Fake Content
                          </SelectItem>
                          <SelectItem value="Off-Topic or Irrelevant">
                            Off-Topic or Irrelevant
                          </SelectItem>
                          <SelectItem value="Conflict of Interest">
                            Conflict of Interest
                          </SelectItem>
                          <SelectItem value="Inappropriate Content">
                            Inappropriate Content
                          </SelectItem>
                          <SelectItem value="Personal Information">
                            Personal Information
                          </SelectItem>
                          <SelectItem value="Violation of Terms">
                            Violation of Terms
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="grid grid-cols-[1fr_2fr] items-center gap-3">
                  <div></div>
                  <p className="text-destructive text-sm">
                    {form.formState.errors.reason?.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-[1fr_2fr] items-start gap-3">
                  <Label>
                    Description for Reporting:{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>
                  <Controller
                    name="descriptionOfReport"
                    control={form.control}
                    render={({ field }) => (
                      <Textarea
                        placeholder="Add description here..."
                        rows={7}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
                <div className="grid grid-cols-[1fr_2fr] items-center gap-3">
                  <div></div>
                  <p className="text-destructive text-sm">
                    {form.formState.errors.descriptionOfReport?.message}
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="destructive" type="submit">
                Submit Report
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default ReportReviewDialog;
