import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";

import { useCallback, useEffect, useMemo, useState, memo } from "react";

import ApplyJobDialog from "@/applicants/shared/Dialogs/ApplyJobDialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import useDebounce from "@/hooks/use-debounce";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { Spinner } from "@/components/ui/spinner";
import JobDetailDialog from "../../../shared/Dialogs/JobDetailDialog";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { _applicantJobService } from "@/services/applicant/JobService";
import { toast } from "sonner";
import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";

import ConfirmationDialogModal from "@/applicants/shared/Dialogs/ConfirmationDialogModal";
import useMediaQuery from "@/hooks/use-media-query";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { JobCard } from "./PostJobCards";

const tailwindColors = [
  "bg-red-100",
  "bg-blue-100",
  "bg-green-100",
  "bg-yellow-100",
  "bg-purple-100",
  "bg-pink-100",
  "bg-indigo-100",
  "bg-teal-100",
  "bg-orange-100",
  "bg-cyan-100",
  "bg-rose-100",
  "bg-emerald-100",
];

type Props = {
  selectedCompany: IHiringCompaniesResponse;
};


const PostedJobs = ({ selectedCompany }: Props) => {
  const { accessToken: authenticated, role } = useSelector(
    (state: RootState) => state.auth
  );
  const [filter, setFilter] = useState("");

  const isUserLoggedIn = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const debouncedSearch = useDebounce(filter, 500);

  // Memoize query params to prevent object recreation
  const [queryParams, setQueryParams] = useState<IJobQueryParams>(() => ({
    keyword: "",
    industry: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "CreateDate",
    sortOrder: "desc",
  }));

  const queryClient = useQueryClient();

  // Memoize the query function
  const queryFn = useCallback(
    () =>
      _hiringCompanyService.getJobsByCompanyId(
        selectedCompany.companyId,
        queryParams
      ),
    [selectedCompany.companyId, queryParams]
  );

  const { data: postedJobs, isFetching } = useQuery({
    queryFn,
    queryKey: ["postedJobs", queryParams, selectedCompany.companyId],
    refetchOnWindowFocus: false,
    enabled: selectedCompany.companyId != null,
    staleTime: 1000 * 60 * 5,
  });

  // Prefetch job details when hovering over jobs
  const prefetchJobDetail = useCallback((jobId: number) => {
    queryClient.prefetchQuery({
      queryKey: ["jobDetails", jobId],
      queryFn: () => _applicantJobService.getJobDetailById(jobId),
      staleTime: 1000 * 60 * 5,
    });
  }, [queryClient]);

  // Stable job colors using job IDs as seeds
  const jobColors = useMemo(() => {
    if (!postedJobs?.items) return {};
    return postedJobs.items.reduce(
      (acc: Record<string, string>, job: IJobResponse) => {
        // Use job ID as seed for consistent colors
        const colorIndex = job.id % tailwindColors.length;
        acc[job.id] = tailwindColors[colorIndex];
        return acc;
      },
      {}
    );
  }, [postedJobs?.items?.map(j => j.id).join(',')]); // Only recalculate if job IDs change

  useEffect(() => {
    setQueryParams((prev) => ({ ...prev, jobName: debouncedSearch }));
  }, [debouncedSearch]);

  const [jobIdToView, setJobIdToView] = useState<number | null>(null);
  const [jobIdToApply, setJobIdToApply] = useState<number | null>(null);
  const [isViewJobDetailDialogOpen, setIsViewJobDetailDialogOpen] = useState(false);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [jobIdToUnsave, setJobIdToUnsave] = useState<number | undefined>(undefined);
  const [isUnsaveConfirmationModalOpen, setIsUnsaveConfirmationModalOpen] = useState(false);

  // Memoize mutation configurations
  const mutateSaveJobConfig = useMemo(
    () => ({
      mutationKey: ["save-job-mutation"],
      mutationFn: _applicantJobService.saveJob,
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["postedJobs"] }),
          queryClient.invalidateQueries({ queryKey: ["savedJobs"] }),
          queryClient.invalidateQueries({ queryKey: ["savedJobsCount"] }),
        ]);
        toast.success("Job Saved");
      },
      onError: () => {
        toast.error("Couldn't save job. Please try again later");
      },
    }),
    [queryClient]
  );

  const mutateUnsaveJobConfig = useMemo(
    () => ({
      mutationFn: _applicantJobService.removeSaveJob,
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["postedJobs"] }),
          queryClient.invalidateQueries({ queryKey: ["savedJobs"] }),
          queryClient.invalidateQueries({ queryKey: ["savedJobsCount"] }),
        ]);
        toast.success("Job was removed from Saved");
      },
      onError: (error: any) => {
        toast.error(
          `Couldn't remove job from Save. Please try again later. ${error.response.message}`
        );
      },
    }),
    [queryClient]
  );

  const mutateSaveJob = useMutation(mutateSaveJobConfig);
  const mutateUnsaveJob = useMutation(mutateUnsaveJobConfig);

  const handleSaveJob = useCallback((jobIdToSave: number) => {
    if (isUserLoggedIn) {
      mutateSaveJob.mutate(jobIdToSave);
    } else {
      dispatch(displayLoginModal());
    }
  }, [isUserLoggedIn, mutateSaveJob, dispatch]);

  const handleUnsaveJob = useCallback(() => {
    if (jobIdToUnsave) {
      mutateUnsaveJob.mutate(jobIdToUnsave);
    }
  }, [jobIdToUnsave, mutateUnsaveJob]);

  const handleOpenApplyJobDialog = useCallback((jobIdToApply: number) => {
    setJobIdToApply(jobIdToApply);
    setIsApplyDialogOpen(true);
  }, []);

  const handleApplyJobSuccess = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ["postedJobs", queryParams, selectedCompany.companyId],
    });
    setIsApplyDialogOpen(false);
    setIsViewJobDetailDialogOpen(false);
  }, [queryClient, queryParams, selectedCompany.companyId]);

  const handleViewJob = useCallback((jobId: number) => {
    setJobIdToView(jobId);
    setIsViewJobDetailDialogOpen(true);
  }, []);

  const handleUnsaveClick = useCallback((jobId: number) => {
    setJobIdToUnsave(jobId);
    setIsUnsaveConfirmationModalOpen(true);
  }, []);

  const isSaving = mutateSaveJob.isPending || mutateUnsaveJob.isPending;

  // Memoize filtered jobs
  const activeJobs = useMemo(
    () => postedJobs?.items.filter((job) => !job.isSuspended) || [],
    [postedJobs?.items]
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-x-3 p-2 sm:p-3 border-b border-border">
        <CardTitle className="font-semibold text-base sm:text-lg">Posted Jobs</CardTitle>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Input
            placeholder="(e.g) Software Engineer"
            className="w-full sm:w-48 md:w-64 text-xs sm:text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <Button size="sm" className="flex-shrink-0">
            {!isFetching ? (
              <MagnifyingGlassIcon className="w-4 h-4" />
            ) : (
              <Spinner className="text-white w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      <section className="px-2 sm:px-0">
        {postedJobs && (
          <div>
            {activeJobs.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
                {activeJobs.filter(job => !job.isExpired).map((job) => (
                  <div
                    key={job.id}
                    onMouseEnter={() => prefetchJobDetail(job.id)}
                  >
                    <JobCard
                      job={job}
                      jobColor={jobColors?.[job.id] || "bg-gray-100"}
                      isDesktop={isDesktop}
                      authenticated={!!authenticated}
                      role={role || ""}
                      onSave={handleSaveJob}
                      onUnsave={handleUnsaveClick}
                      onView={handleViewJob}
                      onApply={handleOpenApplyJobDialog}
                      isSaving={isSaving}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <CardContent className="h-full flex justify-center items-center py-8">
                <CardDescription className="text-sm sm:text-base">
                  No available jobs at the moment.
                </CardDescription>
              </CardContent>
            )}
          </div>
        )}
      </section>

      <JobDetailDialog
        isOpen={isViewJobDetailDialogOpen}
        jobIdToView={jobIdToView}
        onOpenChange={setIsViewJobDetailDialogOpen}
        onApplyJob={handleOpenApplyJobDialog}
      />

      <ApplyJobDialog
        isOpen={isApplyDialogOpen}
        onOpenChange={setIsApplyDialogOpen}
        jobId={jobIdToApply}
        onSuccessfulApplication={handleApplyJobSuccess}
      />

      <ConfirmationDialogModal
        title={"Unsave Job"}
        description={"Are you sure you want to unsave this job?"}
        isOpen={isUnsaveConfirmationModalOpen}
        onOpenChange={setIsUnsaveConfirmationModalOpen}
        onConfirm={handleUnsaveJob}
        confirmationText={"Unsave Job"}
      />
    </div>
  );
};

export default memo(PostedJobs, (prevProps, nextProps) => {
  return prevProps.selectedCompany.companyId === nextProps.selectedCompany.companyId;
});
