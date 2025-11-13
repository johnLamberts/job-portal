import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";
import { User } from "lucide-react";
import { useState } from "react";
import PostReviewDialog from "./PostReviewDialog";
import { useQuery } from "@tanstack/react-query";

// Import Services
import { _companyReviewService } from "@/services/applicant/CompanyReviewService";
import { formatDate } from "@/helpers/dateFormatter";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import CompanyReviewStarRating from "@/applicants/shared/CompanyReviewStarRating/CompanyReviewStarRating";

// const applicantReviews = [
//   {
//     applicantName: "John Doe",
//     review:
//       "I had a great experience working at Company XYZ. The team was supportive, and I learned a lot!",
//     rating: 5,
//     date: "2024-11-01",
//   },
//   {
//     applicantName: "Jane Smith",
//     review:
//       "Company XYZ provides a great work-life balance. I enjoyed my time there.",
//     rating: 4,
//     date: "2024-10-25",
//   },
//   {
//     applicantName: "Michael Brown",
//     review:
//       "The interview process was straightforward, and I appreciated the timely feedback.",
//     rating: 4,
//     date: "2024-10-18",
//   },
//   {
//     applicantName: "Emily Johnson",
//     review:
//       "I found the projects challenging and rewarding. A great place to grow your career!",
//     rating: 5,
//     date: "2024-10-10",
//   },
//   {
//     applicantName: "William Davis",
//     review:
//       "The environment was a bit stressful, but the learning opportunities were invaluable.",
//     rating: 3,
//     date: "2024-10-05",
//   },
//   {
//     applicantName: "Sophia Wilson",
//     review:
//       "I loved the company's culture and the camaraderie among the staff.",
//     rating: 5,
//     date: "2024-09-30",
//   },
//   {
//     applicantName: "James Garcia",
//     review:
//       "A solid internship experience, but I wished for more guidance on projects.",
//     rating: 3,
//     date: "2024-09-20",
//   },
// ];

type Props = {
  selectedCompany: IHiringCompaniesResponse;
};

const CompanyReviews = ({ selectedCompany }: Props) => {
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(
    undefined,
  );

  // For fetching all company reviews
  const { data: companyReviews } = useQuery({
    queryFn: () =>
      _companyReviewService.getCompanyReviewsById(
        selectedCompany.companyId,
        ratingFilter,
      ),
    queryKey: ["companyReviews", selectedCompany.companyId, ratingFilter],
    refetchOnWindowFocus: false,
    enabled: selectedCompany.companyId != undefined,
    staleTime: 1000 * 60 * 5,
  });

  // For fetching whether the applicant can post a review
  const { data: currentUser } = useQuery({
    queryFn: () =>
      _companyReviewService.canUserPostReview(selectedCompany.companyId),
    queryKey: ["canPostReview", selectedCompany.companyId],
    refetchOnWindowFocus: false,
    enabled:
      selectedCompany.companyId != undefined &&
      useSelector((state: RootState) => state.auth.accessToken != null),
    staleTime: 1000 * 60 * 5,
  });

  const [isPostReviewDialogOpen, setIsPostReviewDialogOpen] = useState(false);

  const displayStarCount = (rating: number) => {
    let text = "";
    for (let i = 0; i < rating; i++) {
      text += "★ ";
    }

    return text;
  };

  return (
    <div className="space-y-4">
      <section className="flex justify-between p-3 items-center">
        <div>
          <CardTitle className="text-lg font-semibold">Reviews</CardTitle>
          <CompanyReviewStarRating
            averageStars={companyReviews?.averageReview}
            ratingFilter={ratingFilter}
            setRatingFilter={setRatingFilter}
            reviewsCount={companyReviews?.count}
          />
        </div>

        {/* Conditionally render the Post Review button if user is logged in and if user hasn't posted any review yet for the selected company */}
        {currentUser && currentUser.canPostReview ? (
          <Button
            variant="outline"
            // className="bg-primary-btn-gradient"
            onClick={() => setIsPostReviewDialogOpen(true)}
          >
            Post a Review
          </Button>
        ) : null}
      </section>
      <ScrollArea
        className="md:h-[calc(100vh-480px)] h-[calc(100vh-500px)] pr-5 rounded"
        viewportRef={null}
      >
        <section className="space-y-4 flex flex-col items-center">
          {companyReviews && companyReviews.companyReviews.length > 0 ? (
            companyReviews.companyReviews.map((review, index) => (
              <Card
                key={index}
                className="bg-card border rounded-lg hover:shadow-md transition-shadow p-4 w-full"
              >
                <CardTitle className="font-semibold text-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-x-2">
                      <User className="w-4 h-4" />
                      <p>{review.userName.replace(/\S/g, "*")}</p>
                    </div>
                    <CardDescription className="text-yellow-600">
                      Rating: {displayStarCount(review.rating)}
                    </CardDescription>
                  </div>
                </CardTitle>

                <CardDescription className="my-2">
                  {review.message}
                </CardDescription>
                <CardDescription className="text-sm text-muted-foreground">
                  - {formatDate(review.createDate)}
                </CardDescription>
              </Card>
            ))
          ) : (
            <div className="italic">No reviews found!</div>
          )}
        </section>
      </ScrollArea>

      <PostReviewDialog
        isOpen={isPostReviewDialogOpen}
        onOpenChange={setIsPostReviewDialogOpen}
        companyId={selectedCompany.companyId}
        companyName={selectedCompany.companyName}
      />
    </div>
  );
};

export default CompanyReviews;
