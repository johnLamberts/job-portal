import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { IReportedReviews } from "@/models/adminModels/IReportedReviews";
import {
  getClientReviewsById,
  removeReviewById,
  retainReviewById,
} from "@/services/admin/reportedreviews/reportedreviews-service";
import { DialogTitle } from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Save, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReportedReviewsProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  reviewId: number;
  companyName: string;
}

const ReportedReviewsDialog = ({
  isOpen,
  onClose,
  reviewId,
  companyName,
}: ReportedReviewsProps) => {
  const [disabledButtonId, setDisabledButtonId] = useState<number | null>(null);
  const [changedReviewId, setChangedReviewId] = useState<number | null>(null);
  const [isRetain, setIsRetain] = useState<boolean>(false);
  const [isRemove, setIsRemove] = useState<boolean>(false);
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [description, setDescription] = useState<string>("");
  const [title, setTitle] = useState("");
  const prevStatus = useRef<string | null>(null);
  const [highlight, setHighlight] = useState(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["ReportedReviewsData", reviewId],
    queryFn: () => getClientReviewsById(reviewId),
    staleTime: 5000,
    enabled: !!reviewId,
    refetchInterval: 5000,
    // refetchOnMount: false,
    // enabled: false
  });

  const queryClient = useQueryClient();
  {
    /* RETAIN */
  }
  const retainReviewMutation = useMutation({
    mutationFn: (reviewId: number) => retainReviewById(reviewId),
    onMutate: () => {
      toast.loading("Updating review status...", { id: "update-review" });
    },
    onSuccess: (success: any, _variables: number) => {
      toast.dismiss("update-review");
      toast.success(success.message);
      queryClient.invalidateQueries({
        queryKey: ["ReportedReviewsData"],
      });
      queryClient.invalidateQueries({
        queryKey: ["PendingReviewsCount"],
      });
      setChangedReviewId(_variables);
      setTimeout(() => setChangedReviewId(null), 1500);
      onClose(false);
    },

    onError: (error: any) => {
      toast.dismiss("update-review");
      toast.error(error?.response?.data?.message);
    },
    onSettled: () => {
      setDisabledButtonId(null);
    },
  });

  const handleRetainReviewButton = async (
    reviewId: number | null,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    //const isConfirmed = await confirmSubmission();

    if (reviewId === null) {
      return;
    }
    // if (!isConfirmed) {
    //   retainReviewMutation.reset();
    //   setDisabledButtonId(null);
    //   return;
    // }
    setIsRetain(true);
    retainReviewMutation.mutate(reviewId);
  };

  {
    /* REMOVE */
  }
  const removeReviewMutation = useMutation({
    mutationFn: (reviewId: number) => removeReviewById(reviewId),
    onMutate: () => {
      toast.loading("Updating review status...", { id: "update-review" });
    },
    onSuccess: (success: any, _variables: number) => {
      toast.dismiss("update-review");
      toast.success(success.message);
      queryClient.invalidateQueries({
        queryKey: ["ReportedReviewsData", reviewId],
      });
      queryClient.invalidateQueries({
        queryKey: ["PendingReviewsCount", reviewId],
      });
      setChangedReviewId(_variables);
      setTimeout(() => setChangedReviewId(null), 1500);
      onClose(false);
    },

    onError: (error: any) => {
      toast.dismiss("update-review");
      toast.error(error?.response?.data?.message);
    },
    onSettled: () => {
      setDisabledButtonId(null);
    },
  });

  const handleRemoveReviewButton = async (
    reviewId: number | null,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    setTitle("Are you sure you to Remove the Review?");
    setDescription("Once you confirm, this action cannot be undone.");
    const isConfirmed = await confirmSubmission();
    if (reviewId === null) {
      return;
    }
    if (!isConfirmed) {
      removeReviewMutation.reset();
      setDisabledButtonId(null);
      return;
    }
    setIsRemove(true);
    removeReviewMutation.mutate(reviewId);
  };
  const confirmSubmission = () => {
    return new Promise<boolean>((resolve) => {
      setConfirmResolve(() => resolve);
      setIsConfirmationDialogOpen(true);
    });
  };

  const handleConfirm = (confirmed: boolean) => {
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }

    setIsConfirmationDialogOpen(false);
  };
  return (
    <>
      {isOpen && data?.length > 0 && (
        <Dialog open={isOpen} onOpenChange={onClose}>
          <DialogContent className="w-[90vw] max-w-[auto] max-h-[80VH] p-6 overflow-auto">
            <DialogHeader>
              <DialogTitle />
              <h1 className="text-2xl">
                Review of this company{" "}
                <span className="font-bold">{companyName}</span>
              </h1>
            </DialogHeader>

            {/* Scrollable Reviews */}
            <ScrollArea className="max-h-[auto] pr-4">
              <div className="space-y-6">
                {data?.map((review: IReportedReviews) => (
                  <div
                    key={review.reviewId}
                    className="space-y-6 grid grid-rows-2 gap-2"
                  >
                    {/* Applicant Review */}
                    <Card className="shadow-lg border border-gray-200 overflow-hidden">
                      <CardContent className="p-6 min-h-[200px] max-h-[400px]">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="space-y-4">
                            <ul>
                              <li>
                                <Label className="font-semibold text-lg">
                                  Ratings:
                                </Label>
                                {Array.from({ length: review.rating }).map(
                                  (_, i) => (
                                    <span
                                      key={i}
                                      className="text-yellow-400 text-lg"
                                    >
                                      ★
                                    </span>
                                  )
                                )}
                              </li>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Name:
                                </Label>{" "}
                                <span className="text-sm">
                                  {review.applicantReviewDto.firstName}{" "}
                                  {review.applicantReviewDto.lastName}
                                </span>
                              </li>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Email:
                                </Label>{" "}
                                <span className="text-sm">
                                  {review.applicantReviewDto.email}
                                </span>
                              </li>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Nationality:
                                </Label>{" "}
                                <span className="text-sm">
                                  {review.applicantReviewDto.nationality}
                                </span>
                              </li>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Country:
                                </Label>{" "}
                                <span className="text-sm">
                                  {review.applicantReviewDto.country}
                                </span>
                              </li>
                            </ul>
                          </div>
                          <div>
                            <span className="text-green-600 font-semibold">
                              Applicant Review
                            </span>
                            <blockquote className="mt-2 p-4 bg-gray-50 border-l-4 border-gray-300 italic text-gray-600">
                              <ScrollArea className="max-h-[15vh] overflow-y-auto pr-2">
                                <div className="whitespace-pre-wrap">
                                  {review.applicantReviewDto.message}
                                </div>
                              </ScrollArea>
                            </blockquote>
                          </div>
                          <div className="italic text-md text-gray-500">
                            <Label>Date Created:</Label>{" "}
                            {format(
                              review.applicantReviewDto.dateCreated,
                              "MMMM dd, yyyy"
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Client Report */}
                    <Card className="shadow-lg border border-gray-200 overflow-hidden">
                      <CardContent className="p-6 min-h-[200px]">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div className="space-y-4">
                            <ul>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Company Name:
                                </Label>{" "}
                                <span className="text-sm">
                                  {review.clientReviewDto.companyName}{" "}
                                </span>
                              </li>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Country:
                                </Label>{" "}
                                <span className="text-sm">
                                  {review.clientReviewDto.country}
                                </span>
                              </li>
                              <li>
                                <Label className="text-sm font-semibold">
                                  Reason for Reporting:
                                </Label>
                                <span className="text-red-700 text-sm text-wrap">
                                  {" "}
                                  {review.clientReviewDto.reasonForReporting}
                                </span>
                              </li>
                            </ul>
                          </div>
                          <div>
                            <span className="text-green-600 font-semibold">
                              Description of Report
                            </span>
                            <blockquote className="mt-2 p-4 bg-gray-50 border-l-4 border-gray-300 italic text-gray-600">
                              {review.clientReviewDto.descriptionOfReport}
                            </blockquote>
                          </div>
                          <div className="italic text-md text-gray-500">
                            <Label>Date Reported:</Label>{" "}
                            {format(
                              review.applicantReviewDto.dateCreated,
                              "MMMM dd, yyyy"
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <div className="flex flex-col items-end gap-2 mt-4">
                      <div className="flex gap-4">
                        <Button
                          variant="default"
                          onClick={(e) => {
                            setDisabledButtonId(review.reviewId);
                            handleRetainReviewButton(review.reviewId, e);
                          }}
                          disabled={
                            (disabledButtonId === review.reviewId &&
                              removeReviewMutation.isPending) ||
                            retainReviewMutation.isPending
                          }
                        >
                          <Save className="mr-1" />
                          Retain Review
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={(e) => {
                            setDisabledButtonId(review.reviewId);
                            handleRemoveReviewButton(review.reviewId, e);
                          }}
                          disabled={
                            (disabledButtonId === review.reviewId &&
                              removeReviewMutation.isPending) ||
                            retainReviewMutation.isPending
                          }
                        >
                          <Trash className="mr-1" />
                          Remove Review
                        </Button>
                      </div>
                      {/* <Label
                        className={`italic text-sm transition-colors duration-500 ${
                          changedReviewId === review.reviewId
                            ? "text-orange-600"
                            : "text-gray-800"
                        }`}
                      >
                        Current Review Status: {review.reviewStatus}
                      </Label> */}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      )}

      {isOpen && data?.length === 0 && (
        <Dialog open={true} onOpenChange={onClose}>
          <DialogContent>
            <h2 className="text-center text-xl italic text-muted-foreground">
              No reviews found for this company.
            </h2>
          </DialogContent>
        </Dialog>
      )}

      <ConfirmationDialog
        isOpen={isConfirmationDialogOpen}
        onOpenChange={setIsConfirmationDialogOpen}
        onConfirm={handleConfirm}
        title={title}
        description={description}
      />
    </>
  );
};
export default ReportedReviewsDialog;
