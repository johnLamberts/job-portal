import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from "react";
import ReportReviewDialog from "./components/ReportReviewDialog";
import { formatDate } from "@/helpers/dateFormatter";
import { useQuery } from "@tanstack/react-query";
import { _companyReviewService } from "@/services/client/CompanyReviewService";
import ReportSubmittedNotifDialog from "./components/ReportSubmittedNotifDialog";
import { X } from "lucide-react";

type Props = {};

const Reviews = (props: Props) => {
  const [isReportReviewDialogOpen, setIsReportReviewDialogOpen] =
    useState(false);

  const [isReportSubmittedNotifOpen, setIsReportSubmittedNotifOpen] =
    useState(false);

  const [average, setAverage] = useState(0);

  // Holds the id of the review to be reported
  const [reviewToReport, setReviewToReport] = useState<number | null>(null);

  const [selectedStarRating, setSelectedStarRating] = useState<
    number | undefined
  >(undefined);

  const {
    data: reviews,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _companyReviewService.getReviews(selectedStarRating),
    queryKey: ["companyReviews", selectedStarRating],
  });

  useEffect(() => {
    if (reviews && reviews.length) {
      const reviewCount = reviews.length;

      const sum = reviews
        .map((rev) => rev.rating)
        .reduce((accumulator, currentRating) => {
          return accumulator + currentRating;
        });

      const avg = parseFloat((sum / reviewCount).toFixed(1));
      setAverage(avg);
    }
  }, [reviews, selectedStarRating]);

  const openReportSubmittedModal = () => {
    setIsReportReviewDialogOpen(false);
    setIsReportSubmittedNotifOpen(true);
  };

  const [stars, setStars] = useState(["★", "★", "★", "★", "★"]);
  const [hoveredStar, setHoveredStar] = useState(0);
  const renderStars = (count: number) => {
    return stars.map((star, index) => (
      <p className={index + 1 <= count ? "text-yellow-600" : "text-gray-500"}>
        {star}
      </p>
    ));
  };

  const hoverOnStar = (starNum: number) => {
    setHoveredStar(starNum);
  };

  return (
    <>
      <div className="p-4">
        <div className="flex justify-between items-center grid-cols-2 mb-4">
          <h2 className="text-xl font-semibold ">Applicant Reviews</h2>
        </div>
      </div>

      <div className="flex justify-center w-full">
        <div className="w-[70%]">
          <div className="flex justify-between mb-5">
            <div className="flex items-end gap-x-2">
              <p className="font-bold text-lg">{average.toPrecision(2)}</p>
              <div className="flex items-end text-lg">
                {renderStars(average)}{" "}
                <p className="text-sm text-muted-foreground">
                  ({reviews ? reviews.length : null}{" "}
                  {reviews && reviews.length > 1 ? "Reviews" : "Review"})
                </p>
              </div>
            </div>

            <div className="flex justify-center items-center gap-x-2">
              <p>Filter By:</p>

              <div className="flex justify-center items-center gap-x-1 border border-border rounded-sm p-1">
                <p>Stars</p>
                <div className="flex text-lg">
                  {stars.map((star, index) => (
                    <p
                      onMouseEnter={() => hoverOnStar(index + 1)}
                      onMouseLeave={() => hoverOnStar(0)}
                      onClick={() => setSelectedStarRating(index + 1)}
                      className={`${
                        hoveredStar >= index + 1 ||
                        (selectedStarRating != null ? selectedStarRating : 0) >=
                          index + 1
                          ? "text-yellow-600"
                          : "text-muted-foreground"
                      } cursor-pointer`}
                    >
                      {star}
                    </p>
                  ))}
                </div>

                {selectedStarRating != undefined && (
                  <Button
                    onClick={() => setSelectedStarRating(undefined)}
                    className="p-0"
                    variant={"ghost"}
                  >
                    <X className="w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
          {reviews && reviews.length != 0 ? (
            <ScrollArea
              className="h-[calc(100vh-150px)] pr-5 rounded"
              viewportRef={null}
            >
              <section className="mb-8">
                {reviews.map((review, index) => (
                  <Card
                    key={review.reviewId}
                    className="bg-card border rounded-lg hover:shadow-md transition-shadow mb-4 p-4"
                  >
                    <div className="grid grid-cols-[4fr_1fr] gap-3">
                      <div>
                        <div className="flex justify-between">
                          <div>
                            <CardDescription
                              className={`${
                                review.rating <= 2
                                  ? "text-red-700"
                                  : "text-yellow-600"
                              } text-yellow-600 font-semibold`}
                            >
                              Rating: {review.rating} ★
                            </CardDescription>
                            <CardTitle className="font-semibold text-muted-foreground text-lg">
                              {review.userName}
                            </CardTitle>
                          </div>

                          <CardDescription className="text-sm text-muted-foreground font-semibold">
                            Date Created: {formatDate(review.createDate)}
                          </CardDescription>
                        </div>

                        <CardDescription className="my-2 text-justify">
                          {review.message}
                        </CardDescription>
                      </div>

                      <div className="flex justify-end">
                        {review.isReported ? (
                          <div className="px-1 text-sm italic text-muted-foreground">
                            Reported
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setReviewToReport(review.reviewId);
                              setIsReportReviewDialogOpen(true);
                            }}
                          >
                            Report
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </section>
            </ScrollArea>
          ) : (
            <div className="flex justify-center items-center">
              <p>No reviews yet.</p>
            </div>
          )}
        </div>

        <ReportReviewDialog
          isOpen={isReportReviewDialogOpen}
          onSubmit={openReportSubmittedModal}
          onOpenChange={setIsReportReviewDialogOpen}
          reviewIdToReport={reviewToReport}
        />

        <ReportSubmittedNotifDialog
          isOpen={isReportSubmittedNotifOpen}
          onOpenChange={setIsReportSubmittedNotifOpen}
        />
      </div>
    </>
  );
};

export default Reviews;
