import { Button } from "@/components/ui/button";
import { Card, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Suspense, useEffect, useRef, useState } from "react";
import ApplyJobDialog from "../../shared/Dialogs/ApplyJobDialog";
import JobCard from "../Jobs/components/JobCard";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";
import {} from "@/models/applicantModels/IJob";
import { toast } from "sonner";
import JobDetail from "../Jobs/components/JobDetail";
import {
  ISavedJobDetailResponse,
  ISavedJobResponse,
} from "@/models/applicantModels/ISavedJob";
import { IPaginatedQueryParams } from "@/models/applicantModels/queryModels/IPaginatedQueryModel";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import JobListLoader from "../Jobs/components/JobListLoader";
import { Input } from "@/components/ui/input";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { displayLoginModal } from "@/redux/slices/loginModalDialogSlice";

type Props = {};

const SavedJobs = (props: Props) => {
  // Get the job id from the route parameter if it exists
  const { id } = useParams<{ id?: string }>();
  const jobId = id ? Number(id) : undefined;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [currentJobId, setCurrentJobId] = useState<number>();
  const { accessToken: authenticated, role } = useSelector(
    (state: RootState) => state.auth,
  );

  const viewportRef = useRef<HTMLDivElement>(null);

  const [filterInput, setFilterInput] = useState("");
  const [page, setPage] = useState<number>(1);

  const [savedJobQueryParams, setSavedJobQueryParams] =
    useState<IPaginatedQueryParams>({
      searchTerm: "",
      pageNumber: 1,
      pageSize: 10,
      sortBy: "",
      sortOrder: "desc",
    });

  // Get saved jobs
  const {
    data: savedJobs,
    isLoading,
    error,
    refetch: refetchSavedJobs,
  } = useQuery({
    queryFn: () =>
      _applicantJobService.getAllSavedJobs({
        ...savedJobQueryParams,
        pageNumber: page,
      }),
    queryKey: ["savedJobs", savedJobQueryParams, filterInput, page],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (savedJobs?.items?.length == 0) {
      navigate("/saved-jobs");
      setSelectedJobToView(null);
    }
  }, [savedJobs]);

  // Fetch specific job detail by id
  // This will only execute when jobId is provided in the route parameter: /jobs/{:id}
  const {
    data: savedJobDetail,
    isLoading: isJobDetailsLoading,
    error: errorFetchingJobDetails,
    refetch: refetchSavedJobDetails,
  } = useQuery({
    queryFn: () => _applicantJobService.getSavedJobDetail(jobId),
    queryKey: ["savedJobDetail", jobId],
    enabled: jobId != undefined && savedJobs?.length != 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (savedJobDetail) {
      setSelectedJobToView(savedJobDetail);
    }
  }, [savedJobDetail]);

  // Tracks which job to view
  const [selectedJobToView, setSelectedJobToView] =
    useState<ISavedJobDetailResponse | null>(null);

  // Handle job viewing by changing the route/URI parameters
  const handleSelectJob = (jobToView: ISavedJobResponse) => {
    navigate(`/applicant/saved-jobs/${jobToView.id}`);
  };

  // Mutation for saving a job
  const saveJobMutation = useMutation({
    mutationFn: _applicantJobService.saveJob,
    mutationKey: ["save-job-mutation"],
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["jobs"] });
      await queryClient.invalidateQueries({
        queryKey: ["jobDetail", currentJobId],
      });
      await queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
      await queryClient.invalidateQueries({
        queryKey: ["savedJobDetail", currentJobId],
      });
      toast.success("Job Saved");
    },
    onError: () => {
      toast.warning("Couldn't save job. Please try again later");
    },
  });

  const handleSaveJob = (jobId: number) => {
    setCurrentJobId(jobId);
    if (authenticated) {
      saveJobMutation.mutate(jobId);
    } else {
      // Open login dialog
      dispatch(displayLoginModal());
    }
  };

  // Mutation for unsaving a job
  const unsaveJobMutation = useMutation({
    mutationFn: _applicantJobService.removeSaveJob,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["jobs"] });
      await queryClient.invalidateQueries({
        queryKey: ["jobDetail", currentJobId],
      });
      await queryClient.invalidateQueries({ queryKey: ["savedJobs"] });
      await queryClient.invalidateQueries({
        queryKey: ["savedJobDetail", currentJobId],
      });
      // await toast({ title: "Job was removed from Saved" });
      navigate("/applicant/saved-jobs");
      setSelectedJobToView(null);
      toast.success("Job was removed from Saved ");
    },
    onError: () => {
      toast.warning("Couldn't remove job from save. Please try again later.");
    },
  });

  const handleUnsaveJob = (jobId: number) => {
    setCurrentJobId(jobId);
    if (authenticated) {
      // The actual api call
      unsaveJobMutation.mutate(jobId);
    } else {
      // Open login dialog
      dispatch(displayLoginModal());
    }
  };
  const [jobIdToUnsave, setJobIdToUnsave] = useState<number | undefined>(
    undefined,
  );

  const [isUnsaveConfirmationModalOpen, setIsUnsaveConfirmationModalOpen] =
    useState(false);

  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);

  const [jobIdToApply, setJobIdToApply] = useState<number | null>(null);

  const handleOpenApplyJobDialog = (jobIdToApply: number) => {
    setJobIdToApply(jobIdToApply);
    setIsApplyDialogOpen(true);
  };

  const handleApplyJobSuccess = () => {
    refetchSavedJobDetails();
    refetchSavedJobs();
    setIsApplyDialogOpen(false);
  };

  const [isSearchInputShown, setIsSearchInputShown] = useState(true);

  useEffect(() => {
    if (location.pathname.includes("/jobs")) {
      setIsSearchInputShown(true);
    } else {
      setIsSearchInputShown(false);
    }
  }, [location.pathname]);

  // handles pagination

  const handlePageSizeChange = (updatedPageSize: number) => {
    setSavedJobQueryParams({
      ...savedJobQueryParams,
      pageSize: updatedPageSize,
    });
  };

  const handlePageChange = (selectedPageNum: number) => {
    setPage(selectedPageNum);
    if (viewportRef !== null && viewportRef.current !== null) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleOnNextPageClick = () => {
    setPage(page + 1);
    if (viewportRef !== null && viewportRef.current !== null) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleOnPreviousPageClick = () => {
    setPage(page - 1);
    if (viewportRef !== null && viewportRef.current !== null) {
      viewportRef.current.scrollTop = 0;
    }
  };

  return (
    <>
      <div className="grid lg:grid-cols-jobs-grid h-[calc(100vh-129px)] gap-2 bg-background">
        <div className="h-[calc(100vh-129px)] p-5 pr-0 border border-border rounded-lg">
          <div className="flex justify-between gap-x-3 pr-3 mb-4">
            <Input
              placeholder="Filter by job title..."
              value={filterInput}
              onChange={(e) => setFilterInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter"
                  ? setSavedJobQueryParams({
                      ...savedJobQueryParams,
                      searchTerm: filterInput,
                    })
                  : null
              }
            />
            <Button
              onClick={() =>
                setSavedJobQueryParams({
                  ...savedJobQueryParams,
                  searchTerm: filterInput,
                })
              }
            >
              <Search />
            </Button>
          </div>
          <div className="flex justify-between items-end pr-5  border-border mb-5">
            <h3 className="text-xl font-bold ">Saved Jobs</h3>
            <div className="text-muted-foreground font-semibold text-sm italic">
              {savedJobs?.items?.length}{" "}
              {savedJobs && savedJobs.items.length > 1 ? "jobs" : "job"} saved
            </div>
          </div>

          {/* {filters.country?.length === 0 && filters.jobType?.length === 0 ? (
            <></>
          ) : (
            <></>
          )} */}

          <ScrollArea
            className="h-[calc(100vh-185px-129px)]  pr-5 rounded"
            viewportRef={viewportRef}
          >
            {isLoading && <JobListLoader />}

            {savedJobs != undefined &&
              savedJobs.items.map((savedJob) => {
                return (
                  <JobCard
                    key={savedJob.id}
                    job={savedJob}
                    onOpenApplyDialog={handleOpenApplyJobDialog}
                    onViewJobDetail={handleSelectJob}
                    selectedJobId={selectedJobToView?.id}
                    handleSaveJob={handleSaveJob}
                    isPendingMutation={
                      saveJobMutation.isPending || unsaveJobMutation.isPending
                    }
                    handleUnsaveJob={handleUnsaveJob}
                  />
                );
              })}
          </ScrollArea>
          {savedJobs && (
            <div className="mt-4 flex justify-center items-center">
              <div className="flex items-center gap-x-3">
                <PaginatedLinks
                  currentPageNumber={savedJobs.pageNumber}
                  totalNumberOfPages={savedJobs.totalPages}
                  onPageChange={handlePageChange}
                  onGoToNextPage={handleOnPreviousPageClick}
                  onGoToPrevious={handleOnNextPageClick}
                  onGoToFirstPage={() => handlePageChange(1)}
                  onGoToLastPage={() => handlePageChange(savedJobs.totalPages)}
                />
              </div>
            </div>
          )}
        </div>
        <div className="hidden md:block">
          {selectedJobToView && (
            <Suspense fallback={<>Loading</>}>
              <JobDetail
                className="h-[calc(100vh-129px)]"
                jobDetail={selectedJobToView}
                onApply={handleOpenApplyJobDialog}
                handleSaveJob={handleSaveJob}
                isPendingMutation={
                  saveJobMutation.isPending || unsaveJobMutation.isPending
                }
                handleUnsaveJob={handleUnsaveJob}
              />
            </Suspense>
          )}

          {selectedJobToView === null || savedJobs?.items?.length == 0 ? (
            <Card className="rounded h-[calc(100vh-129px)] bg-background p-4">
              <div className="h-full w-full flex justify-center items-center">
                <CardDescription>No selected job.</CardDescription>
              </div>
              {/* <CardHeader>
            <CardTitle>No Selected Company</CardTitle>
            <CardContent>
              No Selected Company
            </CardContent>
            </CardHeader> */}
            </Card>
          ) : null}
        </div>
      </div>

      <ApplyJobDialog
        isOpen={isApplyDialogOpen}
        onOpenChange={setIsApplyDialogOpen}
        jobId={jobIdToApply}
        onSuccessfulApplication={handleApplyJobSuccess}
      />
    </>
  );
};

export default SavedJobs;
