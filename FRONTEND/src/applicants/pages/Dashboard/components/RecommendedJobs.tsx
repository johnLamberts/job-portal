import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bookmark, ThumbsUp } from "lucide-react";
import { useState, useCallback, useMemo, memo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";
import { Spinner } from "@/components/ui/spinner";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ApplyJobDialog from "@/applicants/shared/Dialogs/ApplyJobDialog";
import { toast } from "sonner";
import JobDetailDialog from "@/applicants/shared/Dialogs/JobDetailDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";
import JobCard from "../../Jobs/components/JobCard";

export interface Job {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  salary: string;
  employmentType: string;
  company: string;
}

type Props = {};

// Memoized JobCardItem component to prevent unnecessary re-renders
const JobCardItem = memo(({ 
  job, 
  onSaveJob, 
  onUnsaveJob, 
  onViewJobDetail, 
  onApply,
  onNavigateToCompany,
  isSaving,
  isUnsaving,
  currentJobId 
}: any) => {
  const isProcessing = (isSaving || isUnsaving) && currentJobId === job.id;

  return (
    <div className="pt-3">
      <Card className="hidden md:block hover:shadow-md relative">
        <Badge
          variant={"emblem"}
          className={cn(
            job.company?.companyType === "Hiring Company"
              ? "bg-yellow-300 text-primary"
              : "bg-primary text-yellow-300",
            "w-fit rounded-full text-[10px] py-1 px-2 leading-none h-fit",
            "absolute -top-[10px] left-6",
          )}
        >
          {job.company?.companyType === "Hiring Company"
            ? "Employer"
            : job.company?.companyType}
        </Badge>
        <CardContent className="pt-6 md:pt-6 flex flex-col gap-y-4">
          <div className="flex flex-row justify-between items-center ">
            <div className="flex items-start gap-1">
              {!job.isAdvertisePrivately && (
                <Avatar>
                  <AvatarImage src={job.company?.logoUrl} />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
              )}

              <div className="flex flex-col">
                <CardTitle className="text-lg font-bold">
                  {job.title}
                </CardTitle>

                <CardDescription
                  className={`text-muted-foreground font-semibold hover:underline cursor-pointer`}
                  onClick={() => onNavigateToCompany(job)}
                >
                  {job.isAdvertisePrivately
                    ? "Confidential Hiring"
                    : job.company?.name}
                </CardDescription>
                <MembershipBadge
                  membershipType={job.company?.membershipType}
                />

                <CardDescription className="font-semibold">
                  {job.monthlySalaryCurrency &&
                  job.monthlySalaryRangeFrom &&
                  job.monthlySalaryRangeTo
                    ? `${formatToCurrency(
                        job.monthlySalaryRangeFrom,
                        job.monthlySalaryCurrency,
                      )} - ${formatToCurrency(
                        job.monthlySalaryRangeTo,
                        job.monthlySalaryCurrency,
                      )} `
                    : "Salary not provided"}
                </CardDescription>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!job.isSaved ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Bookmark this job"
                        disabled={isProcessing}
                        className="hover:scale-110 transition-transform ease-in-out "
                        onClick={() => onSaveJob(job.id)}
                      >
                        <ThumbsUp className="h-12 w-12" />
                        <span className="sr-only">Save</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Save</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <Button
                  variant="default"
                  size="icon"
                  disabled={isProcessing}
                  aria-label="Un bookmark this job"
                  className="hover:scale-110 transition-transform ease-in-out "
                  onClick={() => onUnsaveJob(job.id)}
                >
                  <Bookmark className="h-12 w-12" />
                  <span className="sr-only">Remove from Saved</span>
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => onViewJobDetail(job.id)}
              >
                View
              </Button>

              {!job.hasApplied ? (
                <Button
                  size={"sm"}
                  onClick={() => onApply(job.id)}
                >
                  Apply
                </Button>
              ) : (
                <Button
                  size={"sm"}
                  variant={"outline"}
                  disabled
                >
                  Applied
                </Button>
              )}
            </div>
          </div>

          <CardDescription
            className="custom-preview line-clamp-5 text-foreground "
            dangerouslySetInnerHTML={{
              __html: job.description ? job.description : "",
            }}
          />
        </CardContent>
      </Card>

      <div className="block md:hidden">
        <JobCard
          job={job}
          selectedJobId={undefined}
          onOpenApplyDialog={onApply}
          onViewJobDetail={(selectedJob) => onViewJobDetail(selectedJob.id)}
        />
      </div>
    </div>
  );
});

JobCardItem.displayName = "JobCardItem";

const RecommendedJobs = ({}: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentJobId, setCurrentJobId] = useState<number>();
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState<boolean>(false);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [isJobDetailDialogOpen, setIsJobDetailDialogOpen] = useState<boolean>(false);

  // Memoize query params to prevent unnecessary refetches
  const queryParams = useMemo<IJobQueryParams>(() => ({
    languages: [],
    employmentType: [],
    jobName: "",
    industry: "",
    monthlySalaryRangeCurrency: "",
    monthlySalaryRangeTo: undefined,
    monthlySalaryRangeFrom: undefined,
    pageNumber: 1,
    pageSize: 15,
    sortBy: "",
    sortOrder: "desc",
  }), []);

  const {
    data: recommendedJobs,
    isLoading,
  } = useQuery({
    queryFn: () =>
      _applicantJobService.getRecommendedJobsForDashboard(queryParams),
    queryKey: ["recommendedJobsDashboard", queryParams],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  // Optimized save job mutation with optimistic updates
  const saveJobMutation = useMutation({
    mutationKey: ["save-job-mutation"],
    mutationFn: _applicantJobService.saveJob,
    onMutate: async (jobId) => {
      setCurrentJobId(jobId);
      toast.loading("Saving Job...", { id: "save-job" });

      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ["recommendedJobsDashboard"] });
      const previousData = queryClient.getQueryData(["recommendedJobsDashboard", queryParams]);
      
      queryClient.setQueryData(["recommendedJobsDashboard", queryParams], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items.map((job: any) =>
            job.id === jobId ? { ...job, isSaved: true } : job
          ),
        };
      });

      return { previousData };
    },
    onSuccess: () => {
      // Invalidate only necessary queries
      queryClient.invalidateQueries({ queryKey: ["savedJobsCount"] });
      toast.dismiss("save-job");
      toast.success("Job Saved");
    },
    onError: (_err, _jobId, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(["recommendedJobsDashboard", queryParams], context.previousData);
      }
      toast.dismiss("save-job");
      toast.error("Couldn't save job. Please try again later");
    },
    onSettled: () => {
      setCurrentJobId(undefined);
    },
  });

  // Optimized unsave job mutation with optimistic updates
  const unsaveJobMutation = useMutation({
    mutationFn: _applicantJobService.removeSaveJob,
    onMutate: async (jobId) => {
      setCurrentJobId(jobId);

      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ["recommendedJobsDashboard"] });
      const previousData = queryClient.getQueryData(["recommendedJobsDashboard", queryParams]);
      
      queryClient.setQueryData(["recommendedJobsDashboard", queryParams], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items.map((job: any) =>
            job.id === jobId ? { ...job, isSaved: false } : job
          ),
        };
      });

      return { previousData };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savedJobsCount"] });
      toast.success("Job was removed from Saved");
    },
    onError: (_err, _jobId, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(["recommendedJobsDashboard", queryParams], context.previousData);
      }
      toast.error("Couldn't remove job from Save. Please try again later");
    },
    onSettled: () => {
      setCurrentJobId(undefined);
    },
  });

  // Memoized callbacks to prevent re-renders
  const handleSaveJob = useCallback((jobId: number) => {
    saveJobMutation.mutate(jobId);
  }, [saveJobMutation]);

  const handleUnsaveJob = useCallback((jobId: number) => {
    unsaveJobMutation.mutate(jobId);
  }, [unsaveJobMutation]);

  const handleApply = useCallback((jobIdToApply: number) => {
    setIsApplyDialogOpen(true);
    setSelectedJobId(jobIdToApply);
  }, []);

  const handleSuccessfulApplication = useCallback(async () => {
    // Only invalidate queries that need to be updated
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["recommendedJobsDashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["appliedJobsCount"] }),
    ]);
    setIsApplyDialogOpen(false);
  }, [queryClient]);

  const handleViewJobDetail = useCallback((jobIdToView: number) => {
    setSelectedJobId(jobIdToView);
    setIsJobDetailDialogOpen(true);
  }, []);

  const handleNavigateToCompany = useCallback((job: any) => {
    if (job.isAdvertisePrivately) return;
    navigate(`/companies/${job.company?.id}`);
  }, [navigate]);

  // Memoize empty state to prevent re-renders
  const emptyState = useMemo(() => (
    <div className="md:h-[calc(350px)] flex flex-col justify-center items-center">
      <div className="flex flex-col gap-y-5 justify-center items-center">
        <div className="flex items-center gap-x-2">
          <CardDescription className="text-base italic text-muted-foreground">
            Find the best jobs that suit you.
          </CardDescription>
          <MagnifyingGlassIcon className="w-6 h-6" />
        </div>

        <div className="flex justify-center gap-x-4">
          <Link to={"/applicant/jobs"}>
            <Button className="flex justify-center items-center">
              Browse Job Openings
            </Button>
          </Link>

          <Link to={"/applicant/preferences"}>
            <Button variant={"outline"}>Update My Preferences</Button>
          </Link>
        </div>
      </div>
    </div>
  ), []);

  const hasNoJobs = recommendedJobs?.items.length === 0;
  const hasJobs = recommendedJobs?.items.length !== 0;

  return (
    <div>
      <div className="flex justify-between items-end border-border">
        <h3 className="text-md font-medium">Recommended Jobs for you</h3>
      </div>

      {hasNoJobs && emptyState}

      {hasJobs && (
        <div className="pb-2 pr-0">
          <ScrollArea
            className="h-[calc(100vh-40px)] md:h-[calc(100vh-240px)] md:pr-6 pr-2"
            viewportRef={null}
          >
            {isLoading && (
              <Card>
                <Spinner show={isLoading} />
              </Card>
            )}

            {recommendedJobs && (
              <div className="flex flex-col gap-y-3">
                {recommendedJobs.items.map((job) => (
                  <JobCardItem
                    key={job.id}
                    job={job}
                    onSaveJob={handleSaveJob}
                    onUnsaveJob={handleUnsaveJob}
                    onViewJobDetail={handleViewJobDetail}
                    onApply={handleApply}
                    onNavigateToCompany={handleNavigateToCompany}
                    isSaving={saveJobMutation.isPending}
                    isUnsaving={unsaveJobMutation.isPending}
                    currentJobId={currentJobId}
                  />
                ))}
              </div>
            )}
          </ScrollArea>
          <div className="flex justify-center mt-3">
            <Button onClick={() => navigate("/jobs")}>
              Browse Job Openings
            </Button>
          </div>
        </div>
      )}

      <ApplyJobDialog
        isOpen={isApplyDialogOpen}
        jobId={selectedJobId}
        onSuccessfulApplication={handleSuccessfulApplication}
        onOpenChange={setIsApplyDialogOpen}
      />

      <JobDetailDialog
        isOpen={isJobDetailDialogOpen}
        jobIdToView={selectedJobId}
        onOpenChange={setIsJobDetailDialogOpen}
        onApplyJob={handleApply}
      />
    </div>
  );
};

export default RecommendedJobs;
