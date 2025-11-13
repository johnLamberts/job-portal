import { ScrollArea } from "@/components/ui/scroll-area";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, useCallback, useMemo, memo, useEffect } from "react";
import JobCard from "../../Jobs/components/JobCard";
import { IJobResponse } from "@/models/applicantModels/IJob";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useTranslation } from "@/provider/translation-provider";

type Props = {
  onViewJob: (jobId: number) => void;
  onApplyJob: (jobId: number) => void;
  handleSaveJob: (jobId: number) => void;
  handleUnsaveJob: (jobId: number) => void;
  isPendingMutation: boolean;
};

// Memoize JobCard to prevent unnecessary re-renders
const MemoizedJobCard = memo(JobCard);

const NewestJobs = ({
  onViewJob,
  onApplyJob,
  handleSaveJob,
  handleUnsaveJob,
  isPendingMutation,
}: Props) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState<number>(1);
  const [selectedJob, setSelectedJob] = useState<number | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  // Memoize selector with deep equality check
  const jobQueryParams = useSelector(
    (state: RootState) => state.jobQueryParams,
    (prev, next) => JSON.stringify(prev) === JSON.stringify(next),
  );

  // Memoize query params
  const queryParams = useMemo(
    () => ({
      ...jobQueryParams,
      pageNumber: page,
      pageSize: 10,
    }),
    [jobQueryParams, page],
  );

  // Get newest jobs with optimized caching
  const { data: newestJobs, isLoading } = useQuery({
    queryFn: () => _applicantJobService.getRecommendedJobs(queryParams),
    queryKey: ["jobs", queryParams],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    placeholderData: (previousData) => previousData, // Keep previous data while fetching
  });

  // Scroll to top helper
  const scrollToTop = useCallback(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  }, []);

  // Handle job viewing
  const handleSelectJob = useCallback(
    (jobToView: IJobResponse) => {
      setSelectedJob(jobToView.id);
      onViewJob(jobToView.id);

      // Prefetch: Load job detail data immediately on click for instant display when user navigates
      queryClient.prefetchQuery({
        queryKey: ["jobDetail", jobToView.id],
        queryFn: () => _applicantJobService.getJobDetailById(jobToView.id),
        staleTime: 1000 * 60 * 5,
      });
    },
    [onViewJob, queryClient],
  );

  // Pagination handlers
  const handlePageChange = useCallback(
    (selectedPageNum: number) => {
      setPage(selectedPageNum);
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleNextPage = useCallback(() => {
    if (newestJobs && page < newestJobs.totalPages) {
      setPage((prev) => prev + 1);
      scrollToTop();
    }
  }, [page, newestJobs, scrollToTop]);

  const handlePreviousPage = useCallback(() => {
    if (page > 1) {
      setPage((prev) => prev - 1);
      scrollToTop();
    }
  }, [page, scrollToTop]);

  const handleGoToFirstPage = useCallback(() => {
    handlePageChange(1);
  }, [handlePageChange]);

  const handleGoToLastPage = useCallback(() => {
    if (newestJobs) {
      handlePageChange(newestJobs.totalPages);
    }
  }, [handlePageChange, newestJobs]);

  // Prefetch: Load adjacent pages in background for instant pagination navigation
  useEffect(() => {
    if (!newestJobs) return;

    const prefetchPage = (pageNum: number) => {
      queryClient.prefetchQuery({
        queryKey: ["jobs", { ...queryParams, pageNumber: pageNum }],
        queryFn: () =>
          _applicantJobService.getRecommendedJobs({
            ...queryParams,
            pageNumber: pageNum,
          }),
        staleTime: 1000 * 60 * 5,
      });
    };

    // Prefetch: Load next page if available
    if (page < newestJobs.totalPages) {
      prefetchPage(page + 1);
    }

    // Prefetch: Load previous page if available
    if (page > 1) {
      prefetchPage(page - 1);
    }
  }, [page, queryParams, newestJobs, queryClient]);

  const { t } = useTranslation();
  return (
    <div className="bg-background p-3 sm:p-4 md:p-5 pr-0 border border-border shadow-sm rounded-lg">
      <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 pr-3 sm:pr-5">
        {t("home.newestJobs")}
      </h3>

      <ScrollArea
        className="h-[500px] sm:h-[600px] md:h-[700px] lg:h-[1200px] pr-3 sm:pr-5"
        viewportRef={viewportRef}
      >
        {isLoading && (
          <div className="flex justify-center items-center h-full">
            <p className="text-muted-foreground">Loading jobs...</p>
          </div>
        )}

        {newestJobs?.items.map((job) => (
          <MemoizedJobCard
            key={job.id}
            job={job}
            onOpenApplyDialog={onApplyJob}
            onViewJobDetail={handleSelectJob}
            selectedJobId={selectedJob}
            handleUnsaveJob={handleUnsaveJob}
            handleSaveJob={handleSaveJob}
            isPendingMutation={isPendingMutation}
          />
        ))}

        {newestJobs?.items.length === 0 && (
          <div className="flex justify-center items-center h-full">
            <p className="text-muted-foreground">No jobs found</p>
          </div>
        )}
      </ScrollArea>

      {newestJobs && newestJobs.totalPages > 1 && (
        <div className="mt-3 sm:mt-4 w-full pr-3 sm:pr-5">
          <PaginatedLinks
            currentPageNumber={newestJobs.pageNumber}
            totalNumberOfPages={newestJobs.totalPages}
            onPageChange={handlePageChange}
            onGoToNextPage={handleNextPage}
            onGoToPrevious={handlePreviousPage}
            onGoToFirstPage={handleGoToFirstPage}
            onGoToLastPage={handleGoToLastPage}
          />
        </div>
      )}
    </div>
  );
};

export default memo(NewestJobs);
