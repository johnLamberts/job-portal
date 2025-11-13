import {
  lazy,
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
  memo,
} from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import useMediaQuery from "@/hooks/use-media-query";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Models
import { IJobResponse } from "@/models/applicantModels/IJob";

// Services
import { _applicantJobService } from "@/services/applicant/JobService";

// UI Components
import { Card, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

// App Components
import JobCard from "./components/JobCard";

import { toast } from "sonner";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import SearchInput from "./components/SearchInput";
import { Spinner } from "@/components/ui/spinner";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import {
  clearJobQueryParams,
  setJobQueryParameters,
} from "@/redux/slices/jobQueryParamsSlice";
import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";
import JobDetailDialog from "@/applicants/shared/Dialogs/JobDetailDialog";
import ApplyJobDialog from "@/applicants/shared/Dialogs/ApplyJobDialog";
import JobListLoader from "./components/JobListLoader";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";
import Footer from "../Home/components/Footer";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/provider/translation-provider";

// Lazy Loaded components
const JobDetail = lazy(() => import("./components/JobDetail"));

const JobCardSkeleton = memo(() => (
  <Card className="mb-3 p-4">
    <div className="space-y-3">
      <div className="flex justify-between items-start">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-6 w-16" />
      </div>
    </div>
  </Card>
));
JobCardSkeleton.displayName = "JobCardSkeleton";

const JobDetailSkeleton = memo(() => (
  <div className="p-[2px] h-[calc(100vh-85px-129px)] rounded-xl mb-4 bg-primary-gradient">
    <Card className="rounded-lg h-full bg-background p-6">
      <div className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </Card>
  </div>
));
JobDetailSkeleton.displayName = "JobDetailSkeleton";

const Jobs = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [searchParams, setSearchParams] = useSearchParams();

  // Get the job id from the route parameter if it exists
  const { id } = useParams<{ id?: string }>();
  const jobId = id ? Number(id) : undefined;


  // Memoize selectors to prevent unnecessary re-renders
  const jobQueryParams = useSelector(
    (state: RootState) => state.jobQueryParams,
    (prev, next) => JSON.stringify(prev) === JSON.stringify(next), // Deep equality check
  );

  const { accessToken: authenticated, role } = useSelector(
    (state: RootState) => state.auth,
  );

  // State management
  const initialPage = useMemo(
    () => Number(searchParams.get("page")) || 1,
    [searchParams],
  );
  const [page, setPage] = useState<number>(initialPage);
  const [currentJobId, setCurrentJobId] = useState<number>();
  const [isJobDetailHidden, setIsJobDetailHidden] = useState(false);
  const [isJobDetailDialogOpen, setIsJobDetailDialogOpen] = useState(false);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [jobIdToApply, setJobIdToApply] = useState<number | null>(null);
  const [isSearchInputShown, setIsSearchInputShown] = useState(true);

  const viewportRef = useRef<HTMLDivElement>(null);

  // Memoize query params for React Query to prevent unnecessary refetches
  const queryParams = useMemo(
    () => ({
      ...jobQueryParams,
      pageNumber: page,
      pageSize: 10,
    }),
    [jobQueryParams, page],
  );

  // Get recommended jobs with optimized caching
  const {
    data: recommendedJobs,
    isLoading,
    isSuccess,
    refetch,
    isFetching
  } = useQuery({
    queryFn: async () =>
      await _applicantJobService.getRecommendedJobs(queryParams),
    queryKey: ["jobs", queryParams], // Use full params as key
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
    placeholderData: (previousData) => previousData, // Keep previous data while fetching
  });

  // Fetch specific job detail by id
  const {
    data: jobDetail,
    isLoading: isJobDetailsLoading,
    isSuccess: isJobDetailSuccess,
  } = useQuery({
    queryFn: () => _applicantJobService.getJobDetailById(jobId),
    queryKey: ["jobDetail", jobId], // JobId could be undefined here, creating a cache entry  ["jobDetail", undefined]: { status: 'loading', data: undefined } (without `enabled`);

    staleTime: Infinity, // Infinity because users are not required to get updates from client job updates; Use websockets instead to get client job updates if it's a must
    
    
    // There's a service layer validation, this `enabled` only implements recently  
    // since the previous implemented has been doing unnecessary api req

    // enabled: typeof jobId === "number" && jobId > 0,
    // staleTime: 1000 * 60 * 5,
    // gcTime: 1000 * 60 * 10,
    // refetchOnWindowFocus: false,
  });

  // Optimized mutation invalidation
  const invalidateJobQueries = useCallback(
    async (specificJobId?: number) => {
      const queries = [
        { queryKey: ["jobs"] },
        { queryKey: ["savedJobs"] },
        { queryKey: ["savedJobsCount"] },
      ];

      if (specificJobId) {
        queries.push(
          { queryKey: ["jobDetail", specificJobId.toString()] },
          { queryKey: ["savedJobDetail", specificJobId.toString()] },
        );
      }

      await Promise.all(
        queries.map((query) => queryClient.invalidateQueries(query)),
      );
    },
    [queryClient],
  );

  // Mutation for saving a job
  const saveJobMutation = useMutation({
    mutationFn: _applicantJobService.saveJob,
    onSuccess: async () => {
      await invalidateJobQueries(currentJobId);
      toast.success("Job Saved");
    },
    onError: () => {
      toast.warning("Couldn't save job. Please try again later");
    },
  });

  // Mutation for unsaving a job
  const unsaveJobMutation = useMutation({
    mutationFn: _applicantJobService.removeSaveJob,
    onSuccess: async () => {
      await invalidateJobQueries(currentJobId);
      toast.success("Job was removed from Saved");
    },
    onError: () => {
      toast.warning("Couldn't remove job from save. Please try again later.");
    },
  });

  // Memoized handlers to prevent recreation on every render
  const handleSaveJob = useCallback(
    (jobId: number) => {
      setCurrentJobId(jobId);
      if (authenticated) {
        saveJobMutation.mutate(jobId);
      } else {
        dispatch(displayLoginModal());
      }
    },
    [authenticated, dispatch, saveJobMutation],
  );

  const handleUnsaveJob = useCallback(
    (jobId: number) => {
      setCurrentJobId(jobId);
      if (authenticated) {
        unsaveJobMutation.mutate(jobId);
      } else {
        dispatch(displayLoginModal());
      }
    },
    [authenticated, dispatch, unsaveJobMutation],
  );

  const handleSelectJob = useCallback(
    (jobToView: IJobResponse) => {
      if (isDesktop) {
        navigate(`/jobs/${jobToView.id}`);
      } else {
        navigate(`/jobs/${jobToView.id}`);
        setIsJobDetailDialogOpen(true);
      }
    },
    [isDesktop, navigate],
  );

  const handleFilterChange = useCallback(
    (updatedQueryFilters: IJobQueryParams) => {
      dispatch(
        setJobQueryParameters({ updatedQueryParams: updatedQueryFilters }),
      );
    },
    [dispatch],
  );

  const handleSearch = useCallback(
    async (query: IJobQueryParams) => {
      dispatch(setJobQueryParameters({ updatedQueryParams: query }));
      setPage(1); // Reset to page 1 on new search
      await queryClient.invalidateQueries({ queryKey: ["jobs"] });
      await refetch();
    },
    [dispatch, queryClient],
  );

  const handleClearFilter = useCallback(async () => {
    await dispatch(clearJobQueryParams());
    setPage(1); // Reset to page 1 on clear
    await queryClient.invalidateQueries({ queryKey: ["jobs"] });
  }, [dispatch, queryClient]);

  const handleOpenApplyJobDialog = useCallback((jobIdToApply: number) => {
    setJobIdToApply(jobIdToApply);
    setIsApplyDialogOpen(true);
  }, []);

  const handleApplyJobSuccess = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["jobs"] });
    await queryClient.invalidateQueries({ queryKey: ["jobDetail", jobId] });
    setIsApplyDialogOpen(false);
  }, [queryClient, jobId]);

  // Scroll to top helper
  const scrollToTop = useCallback(() => {
    viewportRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handlePageChange = useCallback(
    (selectedPageNum: number) => {
      setPage(selectedPageNum);
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
    scrollToTop();
  }, [scrollToTop]);

  const handlePreviousPage = useCallback(() => {
    setPage((prev) => prev - 1);
    scrollToTop();
  }, [scrollToTop]);

  // Pagination handlers for first/last page
  const handleGoToFirstPage = useCallback(() => {
    handlePageChange(1);
  }, [handlePageChange]);

  const handleGoToLastPage = useCallback(() => {
    if (recommendedJobs) {
      handlePageChange(recommendedJobs.totalPages);
    }
  }, [handlePageChange, recommendedJobs]);

  // Effect to update URL with page number
  useEffect(() => {
    setSearchParams({ page: page.toString() }, { replace: true });
  }, [page, setSearchParams]);

  // Prefetch next page for better UX
  useEffect(() => {
    if (recommendedJobs && page < recommendedJobs.totalPages) {
      queryClient.prefetchQuery({
        queryKey: ["jobs", { ...queryParams, pageNumber: page + 1 }],
        queryFn: () =>
          _applicantJobService.getRecommendedJobs({
            ...queryParams,
            pageNumber: page + 1,
          }),
      });
    }
  }, [page, queryParams, recommendedJobs, queryClient]);

  // Update job detail visibility based on results
  useEffect(() => {
    setIsJobDetailHidden(!recommendedJobs || recommendedJobs.totalItems === 0);
  }, [recommendedJobs]);

  // Update search input visibility based on route
  useEffect(() => {
    setIsSearchInputShown(location.pathname.includes("/jobs"));
  }, [location.pathname, isSearchInputShown]);

  // Memoize mutation pending state
  const isPendingMutation = useMemo(
    () => saveJobMutation.isPending || unsaveJobMutation.isPending,
    [saveJobMutation.isPending, unsaveJobMutation.isPending],
  );

  // Memoize job count text
  const jobCountText = useMemo(() => {
    if (!recommendedJobs) return "";
    const count = recommendedJobs.totalItems;
    return `${count} ${count === 1 ? "job" : "jobs"} found`;
  }, [recommendedJobs]);

   // Memoize job list rendering
  const jobListContent = useMemo(() => {
      if (isLoading || (isFetching && !recommendedJobs)) {      return (
        <>
          {Array.from({ length: 5 }).map((_, idx) => (
            <JobCardSkeleton key={idx} />
          ))}
        </>
      );
    }

    if (isSuccess && recommendedJobs) {
      return recommendedJobs.items
      .filter((job) => !job.isExpired)
      .map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onOpenApplyDialog={handleOpenApplyJobDialog}
          onViewJobDetail={handleSelectJob}
          selectedJobId={jobId}
          isPendingMutation={isPendingMutation}
          handleSaveJob={handleSaveJob}
          handleUnsaveJob={handleUnsaveJob}
        />
      ));
    }

    return null;
  }, [
    isLoading,
    isFetching,
    isSuccess,
    recommendedJobs,
    handleOpenApplyJobDialog,
    handleSelectJob,
    jobId,
    isPendingMutation,
    handleSaveJob,
    handleUnsaveJob,
  ]);

  return (
      <>
      {isSearchInputShown && (
        <SearchInput
          categoryType="jobs"
          queryFilters={jobQueryParams}
          onChangeFilterInputs={handleFilterChange}
          onSearch={handleSearch}
          onClearFilter={handleClearFilter}
          isQueryLoading={isLoading}
        />
      )}

      <div className="h-[calc(100vh-85px-129px)] grid md:grid-cols-jobs-grid gap-2 bg-background">
        {/* Job List Panel */}
        <div className="h-[calc(100vh-85px-129px)] md:py-5 pl-5 pb-2 pr-0 md:border border-border rounded-lg">
          <div className="flex justify-between items-end pr-5 border-border mb-3">
            <h3 className="text-xl font-bold">Browse Jobs</h3>
            <div className="text-muted-foreground font-semibold text-sm italic">
              {jobCountText}
            </div>
          </div>

          <ScrollArea
            className="h-[calc(100vh-210px-129px)] pr-5 rounded"
            viewportRef={viewportRef}
          >
            {jobListContent}
          </ScrollArea>

          {recommendedJobs && (
            <div className="mt-4 flex justify-center items-center">
              <PaginatedLinks
                currentPageNumber={recommendedJobs.pageNumber}
                totalNumberOfPages={recommendedJobs.totalPages}
                onPageChange={handlePageChange}
                onGoToNextPage={handleNextPage}
                onGoToPrevious={handlePreviousPage}
                onGoToFirstPage={handleGoToFirstPage}
                onGoToLastPage={handleGoToLastPage}
              />
            </div>
          )}
        </div>

        {/* Job Detail Panel */}
        {isDesktop && (
          <>
            {isJobDetailsLoading ? (
              <JobDetailSkeleton />
            ) : isJobDetailSuccess && jobDetail && jobId ? (
              <JobDetail
                className="p-[2px] h-[calc(100vh-85px-129px)] rounded-xl mb-4 bg-primary-gradient"
                jobDetail={jobDetail}
                onApply={handleOpenApplyJobDialog}
                isPendingMutation={isPendingMutation}
                handleSaveJob={handleSaveJob}
                handleUnsaveJob={handleUnsaveJob}
              />
            ) : (
              <Card className="hidden md:block rounded h-[calc(100vh-85px-129px)] bg-background p-4">
                <div className="h-full w-full flex justify-center items-center">
                  <CardDescription>{t("jobOpenings.noSelectedJobs")}</CardDescription>
                </div>
              </Card>
            )}
          </>
        )}

        {/* Dialogs */}
        <ApplyJobDialog
          isOpen={isApplyDialogOpen}
          onOpenChange={setIsApplyDialogOpen}
          jobId={jobIdToApply}
          onSuccessfulApplication={handleApplyJobSuccess}
        />

        <JobDetailDialog
          isOpen={isJobDetailDialogOpen}
          jobIdToView={isJobDetailSuccess && jobDetail ? jobDetail.id : 0}
          onOpenChange={setIsJobDetailDialogOpen}
        />
      </div>
      <Footer />
    </>
  );
};

export default memo(Jobs);
