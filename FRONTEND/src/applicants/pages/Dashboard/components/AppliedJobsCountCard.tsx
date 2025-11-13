import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileCheck, SquareArrowOutUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {};

const AppliedJobsCountCard = (props: Props) => {
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryFn: _applicantJobService.getNumberofAppliedJobs,
    queryKey: ["appliedJobsCount"],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <>
      {isLoading && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-4 w-3" />
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex justify-center items-center ">
              <Skeleton className="h-6 w-4" />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end">
            <Skeleton className="w-5 h-5" />
          </CardFooter>
        </Card>
      )}

      {data && (
        <Card className="hover:border-primary">
          <CardHeader className="md:p-6 p-3">
            <div className="flex justify-between items-center">
              <CardTitle>Applied Jobs</CardTitle>
              <FileCheck size={20} className="text-muted-foreground" />
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex justify-center items-center ">
              <h2 className="text-3xl font-bold ">
                {new Intl.NumberFormat("en-US").format(data.appliedJobsCount)}
              </h2>
            </div>
            {/* <CardDescription className="text-muted-foreground font-medium">
      No. of applied jobs
    </CardDescription> */}
          </CardContent>

          <CardFooter className="flex justify-end">
            <Button
              variant={"outline"}
              // className="bg-search-btn-gradient border border-gray-500"
              onClick={() => navigate("/applied-jobs")}
            >
              View <SquareArrowOutUpRight />
            </Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
};

export default AppliedJobsCountCard;
