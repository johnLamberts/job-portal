import { memo, useState, useCallback, useMemo } from "react";
import Banner from "./Banner";
import NewestJobs from "./NewestJobs";
import JobDetail from "./JobDetail";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";
import ApplyJobDialog from "@/applicants/shared/Dialogs/ApplyJobDialog";
import JobDetailDialog from "@/applicants/shared/Dialogs/JobDetailDialog";
import { getActiveBanners } from "@/services/client/Banner/ServicesBanner";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { toast } from "sonner";
import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/provider/translation-provider";

// Skeleton for banner loading
const BannerSkeleton = memo(() => (
  <div className="w-full lg:w-[160px] xl:w-[180px] 2xl:w-[200px]">
    <Skeleton className="h-[200px] lg:h-[250px] w-full rounded-lg" />
  </div>
));
BannerSkeleton.displayName = "BannerSkeleton";

const Showcase = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  
  // Memoize auth selector
  const authenticated = useSelector(
    (state: RootState) => state.auth.accessToken,
  );

  const [currentJobId, setCurrentJobId] = useState<number>();
  const [isJobDetailDialogOpen, setIsJobDetailDialogOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [jobIdToApply, setJobIdToApply] = useState<number | null>(null);

  // Fetch active banners with optimized settings
  const { 
    data: activeBanners, 
    isSuccess: isBannersSuccess,
    isLoading: isBannersLoading 
  } = useQuery({
    queryKey: ["activeBanners"],
    queryFn: getActiveBanners,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 30, // 30 minutes - banners don't change often
    gcTime: 1000 * 60 * 60, // 1 hour cache
    retry: 1, // Retry once on failure
  });

  // Memoize filtered banners to avoid recalculating on every render
  const { leftBanners, rightBanners } = useMemo(() => {
    if (!activeBanners || activeBanners.length === 0) {
      return { leftBanners: [], rightBanners: [] };
    }

    const isEven = (val: number) => val % 2 === 0;

    return {
      leftBanners: activeBanners.filter((_, index) => !isEven(index + 1)),
      rightBanners: activeBanners.filter((_, index) => isEven(index + 1)),
    };
  }, [activeBanners]);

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

  const handleViewJobDetail = useCallback((jobIdToView: number) => {
    setSelectedJobId(jobIdToView);
    if (window.innerWidth < 1024) {
      setIsJobDetailDialogOpen(true);
    }
  }, []);

  const handleOpenApplyJobDialog = useCallback((jobIdToApply: number) => {
    setJobIdToApply(jobIdToApply);
    setIsApplyDialogOpen(true);
  }, []);

  const handleApplyJobSuccess = useCallback(async () => {
    await invalidateJobQueries(selectedJobId || undefined);
    setIsApplyDialogOpen(false);
  }, [invalidateJobQueries, selectedJobId]);

  // Memoize mutation pending state
  const isPendingMutation = useMemo(
    () => saveJobMutation.isPending || unsaveJobMutation.isPending,
    [saveJobMutation.isPending, unsaveJobMutation.isPending],
  );

  // Memoize banner rendering
  const leftBannersContent = useMemo(() => {
    if (isBannersLoading) {
      return <BannerSkeleton />;
    }
    
    return leftBanners.map((banner, index) => (
      <Banner key={`left-${banner.id || index}`} bannerInfo={banner} />
    ));
  }, [isBannersLoading, leftBanners]);

  const rightBannersContent = useMemo(() => {
    if (isBannersLoading) {
      return <BannerSkeleton />;
    }
    
    return rightBanners.map((banner, index) => (
      <Banner key={`right-${banner.id || index}`} bannerInfo={banner} />
    ));
  }, [isBannersLoading, rightBanners]);

  return (
    <div className="flex flex-col gap-y-2 md:gap-y-5">
      <div className="flex justify-center mt-10 md:mt-16">
        <h3 className="text-2xl md:text-4xl font-bold text-primary">
          {t("home.findYourBilingualCareer")}
        </h3>
      </div>

      <div className="flex flex-col md:gap-y-20 gap-y-20 h-fit">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[160px_1fr_160px] xl:grid-cols-[180px_1fr_180px] 2xl:grid-cols-[200px_1fr_200px] gap-2 lg:gap-3 xl:gap-4 px-2">
            {/* Left Sidebar */}
            <div className="flex flex-row lg:flex-col gap-2 justify-center lg:justify-start overflow-x-auto lg:overflow-x-visible lg:mt-3 px-2 lg:px-0">
              {leftBannersContent}
            </div>

            {/* Main Content - Maximum Width */}
            <div className="min-w-0 w-full">
              <div
                className={`grid ${
                  selectedJobId
                    ? "grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] xl:grid-cols-[1.3fr_0.7fr]"
                    : "grid-cols-1"
                } gap-2 lg:gap-3 xl:gap-4 bg-transparent p-2`}
              >
                <div className="block w-full">
                  <NewestJobs
                    onViewJob={handleViewJobDetail}
                    onApplyJob={handleOpenApplyJobDialog}
                    handleUnsaveJob={handleUnsaveJob}
                    handleSaveJob={handleSaveJob}
                    isPendingMutation={isPendingMutation}
                  />
                </div>

                {selectedJobId && (
                  <div className="block w-full">
                    <JobDetail
                      jobIdToView={selectedJobId}
                      onApplyJob={handleOpenApplyJobDialog}
                      handleUnsaveJob={handleUnsaveJob}
                      handleSaveJob={handleSaveJob}
                      isPendingMutation={isPendingMutation}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar */}

             <div className="flex flex-row lg:flex-col gap-2 justify-center lg:justify-start overflow-x-auto lg:overflow-x-visible lg:mt-3 px-2 lg:px-0">
              {rightBannersContent}
            </div>
          </div>
        </div>
      </div>

      <JobDetailDialog
        isOpen={isJobDetailDialogOpen}
        jobIdToView={selectedJobId}
        onOpenChange={setIsJobDetailDialogOpen}
      />

      <ApplyJobDialog
        isOpen={isApplyDialogOpen}
        jobId={jobIdToApply}
        onSuccessfulApplication={handleApplyJobSuccess}
        onOpenChange={setIsApplyDialogOpen}
      />
    </div>
  );
};

export default memo(Showcase);
