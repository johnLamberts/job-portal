import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useQuery } from "@tanstack/react-query";
import { BookmarkCheck, SquareArrowOutUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Props = {
  onRefetchSavedJobsCount: () => void;
};

const SavedJobsCountCard = (props: Props) => {
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryFn: _applicantJobService.getNumberOfSavedJobs,
    queryKey: ["savedJobsCount"],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <>
      {data && (
        <Card className="hover:border-primary">
          <CardHeader className="md:p-6 p-3">
            <div className="flex justify-between items-center">
              <CardTitle>Saved Jobs</CardTitle>
              <BookmarkCheck size={20} className="text-muted-foreground" />
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex justify-center items-center mb-1">
              <h2 className="text-3xl font-bold">{data.savedJobsCount}</h2>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end">
            <Button
              variant={"outline"}
              onClick={() => navigate("/saved-jobs")}
              // className="bg-search-btn-gradient border border-gray-500"
            >
              View <SquareArrowOutUpRight />
            </Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
};

export default SavedJobsCountCard;
