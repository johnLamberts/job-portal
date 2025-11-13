import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User } from "lucide-react";

import { useQuery } from "@tanstack/react-query";

// Import Services
import { _companyReviewService } from "@/services/client/CompanyReviewService";
import { formatDate } from "@/helpers/dateFormatter";
import { Link } from "react-router-dom";

type Props = {};

const CompanyReviews = ({}: Props) => {
  // For fetching all company reviews
  const {
    data: companyReviews,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _companyReviewService.getReviews(),
    queryKey: ["companyReviews"],
    refetchOnWindowFocus: false,
  });

  return (
    <div className="space-y-4">
      <section className="flex justify-between p-3 items-center">
        <CardTitle className="text-lg font-semibold">Reviews</CardTitle>

        <Link to={"/client/reviews"}>
          <Button
            variant="outline"
            // className="bg-primary-btn-gradient"
          >
            Manage Reviews
          </Button>
        </Link>
      </section>
      <ScrollArea
        className="h-[calc(100vh-460px)] pr-5 rounded"
        viewportRef={null}
      >
        <section className="space-y-4">
          {companyReviews &&
            companyReviews.map((review, index) => (
              <Card
                key={index}
                className="bg-card border rounded-lg hover:shadow-md transition-shadow p-4"
              >
                <CardTitle className="font-semibold text-lg">
                  <div className="flex items-center gap-x-2">
                    <User className="w-4 h-4" />
                    <p>{review.userName.replace(/\S/g, "*")}</p>
                  </div>
                </CardTitle>
                <CardDescription className="text-yellow-600">
                  Rating: {review.rating} ★
                </CardDescription>

                <CardDescription className="my-2">
                  {review.message}
                </CardDescription>
                <CardDescription className="text-sm text-muted-foreground">
                  - {formatDate(review.createDate)}
                </CardDescription>
              </Card>
            ))}
        </section>
      </ScrollArea>
    </div>
  );
};

export default CompanyReviews;
