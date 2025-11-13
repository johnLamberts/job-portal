import { ArrowUpDown, Briefcase, RefreshCcw, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IPostedJobQueryParams } from "@/models/clientModels/queryModel/IPostedJobQueryModel";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { _clientjobService } from "@/services/client/JobService";
import DataTable from "@/client/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "date-fns";
import useDebounce from "@/hooks/use-debounce";
import JobDetailDialog from "../PostedJob/components/JobDetailDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { IRepostJobPostRequest } from "@/models/clientModels/Job/ICreateJob";
import { _creditService } from "@/services/client/Credit/CreditService";
import { Badge } from "@/components/ui/badge";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import JobAdvertisementButton from "@/client/pages/Jobs/components/JobAdvertisementButton";
import BuyPackageButton from "../components/BuyPackageButton";

export default function ExpiredJobs() {
  const [isReActiveJobAdDialogOpen, setIsReactiveJobAdDialogOpen] =
    useState(false);

  const [jobIdToReactivate, setJobIdToReactivate] = useState(0);

  const [queryParams, setQueryParams] = useState<IPostedJobQueryParams>({
    jobName: "",
    location: "",
    workSetUp: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "CreateDate",
    sortOrder: "desc",
  });

  const [postedJobs, setPostedJobs] =
    useState<IPaginatedResponse<IJobResponse>>();
  //const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeJobCredits, setActiveJobCredits] = useState<number | null>(0);

  const [filterByJobTitle, setFilterByJobTitle] = useState<string>("");

  const debouncedSearch = useDebounce(filterByJobTitle, 1000);

  const {
    data: Jobs,
    isLoading,
    refetch: refetchJobAd,
  } = useQuery({
    queryFn: async () => await _clientjobService.getJobsExpired(queryParams),
    queryKey: ["expiredpostedJobs", queryParams],
    refetchOnWindowFocus: false,
    staleTime: 0,
  });

  useEffect(() => {
    if (Jobs) {
      if (Jobs.items.length > 0) {
        setPostedJobs(Jobs);
        setQueryParams((prev) => ({
          ...prev,
          pageNumber: Jobs.pageNumber,
          pageSize: Jobs.pageSize,
        }));
      }
    }
  }, [Jobs]);

  // fetching credits info
  const {
    data: activeCredits,
    isActiveCreditsLoading,
    activeCreditsError,
  } = useQuery({
    queryKey: ["jobAdCredits"],
    queryFn: _creditService.getActiveCredits,
  });

  // get the current active job ad credits
  useEffect(() => {
    setQueryParams({ ...queryParams, jobName: debouncedSearch });
  }, [debouncedSearch]);

  useEffect(() => {
    if (activeCredits) {
      const jobCredits = activeCredits.reduce(
        (sum, credit) =>
          sum + (credit.jobAdCredits - credit.consumedJobAdCredits),
        0
      );

      setActiveJobCredits(jobCredits);
      console.log("jobCredits", jobCredits);
    }
  }, [activeCredits]);

  const navigate = useNavigate();
  const [isViewJobDetailDialogOpen, setIsViewJobDetailDialogOpen] =
    useState(false);

  const [jobIdToView, setJobIdToView] = useState<number | null>(null);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: _clientjobService.repostJobAd,
    onSuccess: async (response) => {
      console.log(response);
      toast.success(response.message);
      await queryClient.invalidateQueries({ queryKey: ["jobAdCredits"] });

      await queryClient.refetchQueries({ queryKey: ["postedJobs"] });
      await refetchJobAd();
      setIsReactiveJobAdDialogOpen(false);
      // toast.success("Job was moved to active jobs page");
      // navigate("/client/posted-jobs");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleRepostJobAd = (id: number, selectedMonthValidity: number) => {
    const request: IRepostJobPostRequest = {
      jobId: id,
      noOfMonthsValidity: selectedMonthValidity,
    };
    mutation.mutate(request);
  };

  const handleQueryChange = (
    key: keyof IPostedJobQueryParams,
    value: IPostedJobQueryParams[typeof key]
  ) => {
    setQueryParams({ ...queryParams, [key]: value });
  };

  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageIndex });
  };

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  // Column Definition
  const postedJobColumns: ColumnDef<IJobResponse>[] = [
    {
      accessorKey: "title",
      header: () => (
        <div className="flex justify-start">
          <Button
            variant={"ghost"}
            onClick={() => {
              const currentSortOrder = queryParams.sortOrder;
              currentSortOrder == "desc"
                ? setQueryParams({
                    ...queryParams,
                    sortOrder: "asc",
                    sortBy: "job-title",
                  })
                : setQueryParams({
                    ...queryParams,
                    sortOrder: "desc",
                    sortBy: "job-title",
                  });
            }}
          >
            Job Title <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => <span>{row.original.title}</span>,
    },
    {
      accessorKey: "workLocation",
      header: () => (
        <div className="flex justify-start">
          <Button
            variant={"ghost"}
            onClick={() => {
              const currentSortOrder = queryParams.sortOrder;
              currentSortOrder == "desc"
                ? setQueryParams({
                    ...queryParams,
                    sortOrder: "asc",
                    sortBy: "location",
                  })
                : setQueryParams({
                    ...queryParams,
                    sortOrder: "desc",
                    sortBy: "location",
                  });
            }}
          >
            Location <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <span className="text-left">{row.original.workLocation}</span>
      ),
    },
    {
      accessorKey: "setup",
      header: () => (
        <div className="flex justify-center">
          <Button
            variant={"ghost"}
            onClick={() => {
              const currentSortOrder = queryParams.sortOrder;
              currentSortOrder == "desc"
                ? setQueryParams({
                    ...queryParams,
                    sortOrder: "asc",
                    sortBy: "work-setup",
                  })
                : setQueryParams({
                    ...queryParams,
                    sortOrder: "desc",
                    sortBy: "work-setup",
                  });
            }}
          >
            Work Setup <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => <p className="text-center">{row.original.setup}</p>,
    },

    {
      accessorKey: "datePosted",
      header: () => (
        <div className="flex justify-center">
          <Button
            variant={"ghost"}
            onClick={() => {
              const currentSortOrder = queryParams.sortOrder;
              currentSortOrder == "desc"
                ? setQueryParams({
                    ...queryParams,
                    sortOrder: "asc",
                    sortBy: "date-posted",
                  })
                : setQueryParams({
                    ...queryParams,
                    sortOrder: "desc",
                    sortBy: "date-posted",
                  });
            }}
          >
            Date Posted <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <p className="text-center">
          {formatDate(new Date(row.original.createDate), "MMM dd, yyyy")}
        </p>
      ),
    },

    {
      accessorKey: "expirationDate",
      header: () => (
        <div className="flex justify-center">
          <Button
            variant={"ghost"}
            onClick={() => {
              const currentSortOrder = queryParams.sortOrder;
              currentSortOrder == "desc"
                ? setQueryParams({
                    ...queryParams,
                    sortOrder: "asc",
                    sortBy: "expiration-date",
                  })
                : setQueryParams({
                    ...queryParams,
                    sortOrder: "desc",
                    sortBy: "expiration-date",
                  });
            }}
          >
            Expiration Date <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const expirationDate = new Date(row.original.expirationDate);
        const today = new Date();
        const threeDaysBeforeExpiration = new Date();
        threeDaysBeforeExpiration.setDate(today.getDate() + 3);

        // Check if expiration date is within the next 3 days or past
        const isExpiringSoon =
          expirationDate <= threeDaysBeforeExpiration &&
          expirationDate >= today;
        const isExpired = expirationDate < today;

        return (
          <div
            className={`text-center
              ${
                isExpired
                  ? "text-red-600"
                  : isExpiringSoon
                  ? "text-orange-500"
                  : ""
              }
            `}
          >
            {formatDate(new Date(row.original.expirationDate), "MMM dd, yyyy")}
          </div>
        );
      },
    },

    {
      accessorKey: "viewsCount",
      header: () => (
        <div className="flex justify-center">
          <Button
            variant={"ghost"}
            onClick={() => {
              setQueryParams({
                ...queryParams,
                sortBy: "view-count",
                sortOrder: queryParams.sortOrder === "desc" ? "asc" : "desc",
              });
            }}
          >
            Views <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.original.totalViewCount}</div>
      ),
    },

    {
      accessorKey: "saveCount",
      header: () => (
        <div className="flex justify-center">
          <Button
            variant={"ghost"}
            onClick={() => {
              setQueryParams({
                ...queryParams,
                sortBy: "save-count",
                sortOrder: queryParams.sortOrder === "desc" ? "asc" : "desc",
              });
            }}
          >
            Saves <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link to={`/client/posted-jobs/${row.original.id}/saves`}>
                <p className="font-semibold text-sky-600 underline text-center">
                  {row.original.totalSaveCount}
                </p>
              </Link>
            </TooltipTrigger>
            <TooltipContent className="bg-sky-500">
              <p className="font-semibold">View Save List</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },

    {
      accessorKey: "appliedCount",
      header: () => (
        <div className="flex justify-center">
          <Button
            variant={"ghost"}
            onClick={() => {
              setQueryParams({
                ...queryParams,
                sortBy: "applied-count",
                sortOrder: queryParams.sortOrder === "desc" ? "asc" : "desc",
              });
            }}
          >
            Applied <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to={`/client/posted-jobs/${row.original.id}/applicants`}
                onClick={() => {
                  setJobIdToView(row.original.id);
                }}
              >
                <p className="font-semibold text-sky-600 underline text-center">
                  {row.original.totalAppliedCount}
                </p>
              </Link>
            </TooltipTrigger>
            <TooltipContent className="bg-sky-500">
              <p className="font-semibold">View Applied Applicant</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },

    {
      id: "status",
      header: () => {
        return <div className="text-center">Status</div>;
      },
      cell: ({ row }) => {
        const status = row.original.status;
        const isPrivate = row.original.isAdvertisePrivately;
        const isSuspended = row.original.isSuspended;
        const isExpired = row.original.isExpired;
        return (
          <div className="flex flex-col gap-y-1">
            <Badge
              className={
                status == 1 && isExpired && !isSuspended
                  ? "bg-red-600 text-white hover:bg-red-600"
                  : status == 1 && isSuspended
                  ? "bg-amber-400 text-black hover:bg-amber-400"
                  : status == 1 && !isSuspended
                  ? "bg-green-600 text-white hover:bg-green-600"
                  : ""
              }
            >
              {status == 1 && isExpired && !isSuspended
                ? "Expired"
                : status == 1 && isSuspended
                ? "Suspended"
                : status == 1 && !isSuspended
                ? "Active"
                : "Stopped"}
            </Badge>

            {isPrivate && (
              <Badge className="bg-purple-600 hover:bg-purple-700 text-white">
                Private
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => {
        return <div className="text-center">Actions</div>;
      },
      cell: ({ row }) => {
        const jobRow = row.original;
        return (
          <div className="flex justify-center gap-2">
            <>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      className="border border-input bg-sky-700"
                      size="sm"
                      onClick={() => {
                        setJobIdToView(jobRow.id);
                        setIsViewJobDetailDialogOpen(true);
                      }}
                    >
                      <Eye />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-sky-500">
                    <p className="font-semibold">View</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
            <>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link to={`/client/repost-job-posting/${jobRow.id}`}>
                      <Button
                        className="border border-input"
                        size="sm"
                        variant="default"
                        // onClick={() => {
                        //   setIsReactiveJobAdDialogOpen(true);
                        //   setJobIdToReactivate(jobRow.id);
                        // }}
                      >
                        <RefreshCcw />
                      </Button>
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent className="bg-sky-500">
                    <p className="font-semibold">Re-post</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
          </div>
        );
      },
    },
  ];
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-x-2">
          <Briefcase className="text-red-500" />
          <h2 className="text-xl font-semibold text-red-500">JOB AD</h2>
          <span className="text-sm text-gray-500">Expired Advertisement</span>
        </div>
        <div className="flex gap-2">
          <BuyPackageButton variant="default" />
          <JobAdvertisementButton variant="default" />
        </div>
      </div>
      <p className="text-sm italic">
        You have {activeJobCredits} Job Ad credits remaining
      </p>
      <div className="flex items-center">
        <Input
          placeholder="Filter by job title..."
          onChange={(e) => setFilterByJobTitle(e.target.value)}
          className="flex max-w-[250px] "
        />
      </div>

      <DataTable
        columns={postedJobColumns}
        data={postedJobs?.items || []}
        tableHeight={"h-[calc(100vh-300px)]"}
        isLoading={isLoading}
        onSortingChange={function (sorting: any): void {
          throw new Error("Function not implemented.");
        }}
        sorting={undefined}
        pageCount={Math.ceil(
          postedJobs?.items.length || 0 / queryParams.pageSize
        )}
        onPageSizeChange={handlePageSizeChange}
        onPageIndexChange={handlePageIndexChange}
        pagination={{
          pageSize: queryParams.pageSize,
          pageIndex: postedJobs?.pageNumber ?? 1,
          pageCount: postedJobs?.totalPages || 1,
          hasNextPage: postedJobs?.hasNextPage || false,
          hasPreviousPage: postedJobs?.hasPreviousPage || false,
        }}
      />

      {/* <ReActiveJobAdDialog
        isOpen={isReActiveJobAdDialogOpen}
        onOpenChange={setIsReactiveJobAdDialogOpen}
        onReactivate={handleRepostJobAd}
        jobIdToReactivate={jobIdToReactivate}
        isMutationPending={mutation.isPending}
      /> */}

      <JobDetailDialog
        isOpen={isViewJobDetailDialogOpen}
        onOpenChange={setIsViewJobDetailDialogOpen}
        jobIdToView={jobIdToView}
      />
    </div>
  );
}
