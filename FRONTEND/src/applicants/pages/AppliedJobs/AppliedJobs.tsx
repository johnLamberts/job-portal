import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  ChevronLeftIcon,
  ChevronRightIcon,
  Filter,
  Search,
} from "lucide-react";
import { useRef, useState } from "react";
import { formatDate } from "@/helpers/dateFormatter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";
import {
  IAppliedJobResponse,
  ISendFollowUpRequest,
} from "@/models/applicantModels/IAppliedJob";
import JobDetailDialog from "../../shared/Dialogs/JobDetailDialog";
import DataTable from "@/applicants/shared/DataTable";
import { IAppliedJobQueryParams } from "@/models/applicantModels/queryModels/IAppliedJobQueryModel";
import FollowupConfirmationDialog from "./components/FollowupConfirmationDialog";
import { toast } from "sonner";
import { AxiosError } from "axios";
import AppliedJobCard from "./components/AppliedJobCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";

interface AppliedJobs {
  id: number;
  title: string;
  description: string;
  detailedDescription: string;
  date: string;
  location: string;
  salary: string;
  employmentType: string;
  companyName: string;
  status: string;
  companyLogo: string;
}

type Props = {};

const AppliedJobs = (props: Props) => {
  // const [jobFilterInput, setJobFilterInput] = useState("");
  const [keyWordFilterInput, setKeywordFilterInput] = useState("");

  const [queryParams, setQueryParams] = useState<IAppliedJobQueryParams>({
    jobName: "",
    keyword: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "date-applied",
    sortOrder: "desc",
    industry: "",
    country: "",
    company: "",
    employmentType: "",
    location: "",
    status: "",
  });

  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  const [selectedAppliedJobId, setSelectedAppliedJobId] = useState<
    number | null
  >(null);

  const [isFollowUpDialogOpen, setIsFollowUpDialogOpen] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);

  // Fetch applied jobs
  const { data: appliedJobs } = useQuery({
    queryFn: () => _applicantJobService.getAppliedJobs(queryParams),
    queryKey: ["appliedJobs", queryParams],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({
      ...queryParams,
      pageSize: updatedPageSize,
      pageNumber: 1,
    });
    if (viewportRef !== null && viewportRef.current !== null) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const handlePageNumberChange = (updatedPageNumber: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageNumber + 1 });
    if (viewportRef !== null && viewportRef.current !== null) {
      viewportRef.current.scrollTop = 0;
    }
  };

  const handleQueryChange = (
    key: keyof IAppliedJobQueryParams,
    value: IAppliedJobQueryParams[typeof key],
  ) => {
    setQueryParams({ ...queryParams, [key]: value });
  };

  const [isViewJobDetailsModalOpen, setIsViewJobDetailsModalOpen] =
    useState(false);

  const columns: ColumnDef<IAppliedJobResponse>[] = [
    {
      accessorKey: "job.jobTitle",
      header: ({ row }) => (
        <Button
          variant={"ghost"}
          onClick={() => {
            const currentSortOrder = queryParams.sortOrder;
            currentSortOrder == "desc"
              ? setQueryParams({
                  ...queryParams,
                  sortOrder: "asc",
                  sortBy: "title",
                })
              : setQueryParams({
                  ...queryParams,
                  sortOrder: "desc",
                  sortBy: "title",
                });
          }}
        >
          Job Title <ArrowUpDown />
        </Button>
      ),
    },
    {
      accessorKey: "job.companyName",
      header: ({ row }) => (
        <Button
          variant={"ghost"}
          onClick={() => {
            const currentSortOrder = queryParams.sortOrder;
            currentSortOrder == "desc"
              ? setQueryParams({
                  ...queryParams,
                  sortOrder: "asc",
                  sortBy: "company",
                })
              : setQueryParams({
                  ...queryParams,
                  sortOrder: "desc",
                  sortBy: "company",
                });
          }}
        >
          Company <ArrowUpDown />
        </Button>
      ),
    },
    {
      accessorKey: "job.employmentType",
      header: ({ row }) => (
        <Button
          variant={"ghost"}
          onClick={() => {
            const currentSortOrder = queryParams.sortOrder;
            currentSortOrder == "desc"
              ? setQueryParams({
                  ...queryParams,
                  sortOrder: "asc",
                  sortBy: "employment-type",
                })
              : setQueryParams({
                  ...queryParams,
                  sortOrder: "desc",
                  sortBy: "employment-type",
                });
          }}
        >
          Employment Type <ArrowUpDown />
        </Button>
      ),
    },

    {
      accessorKey: "job.location",
      header: ({ row }) => (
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
      ),
    },
    {
      accessorKey: "date",
      header: ({ row }) => (
        <Button
          variant={"ghost"}
          onClick={() => {
            const currentSortOrder = queryParams.sortOrder;
            currentSortOrder == "desc"
              ? setQueryParams({
                  ...queryParams,
                  sortOrder: "asc",
                  sortBy: "date-applied",
                })
              : setQueryParams({
                  ...queryParams,
                  sortOrder: "desc",
                  sortBy: "date-applied",
                });
          }}
        >
          Date Applied <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <p className="">{formatDate(row.original.dateApplied.toString())}</p>
      ),
    },
    {
      accessorKey: "status",
      header: () => {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-fit">
                Status <Filter className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-popover rounded shadow-sm shadow-muted">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup
                value={queryParams.status}
                onValueChange={(val) => {
                  handleQueryChange("status", val);
                }}
              >
                <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>

                <DropdownMenuRadioItem value="Applied">
                  Applied
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Invited">
                  Invited
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Hired">
                  Hired
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="ActiveFile">
                  ActiveFile
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Failed">
                  Failed
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      cell: ({ row }) => {
        const appliedJobRow = row.original;
        if (appliedJobRow.status === "Applied") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800 border border-border">
              {appliedJobRow.status}
            </div>
          );
        } else if (appliedJobRow.status === "Invited") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800 border border-border">
              {appliedJobRow.status}
            </div>
          );
        } else if (appliedJobRow.status === "Hired") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-green-100 text-green-800 border border-border">
              {appliedJobRow.status}
            </div>
          );
        } else if (appliedJobRow.status === "ActiveFile") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-purple-200 text-puple-800 border border-border">
              {appliedJobRow.status}
            </div>
          );
        }
        return (
          <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800 border border-border">
            {appliedJobRow.status}
          </div>
        );
      },
    },

    {
      id: "actions",
      header: () => <div className="flex justify-center">Actions</div>,
      cell: ({ row }) => {
        const appliedJobs = row.original;
        return (
          <div className="flex items-center justify-center gap-3">
            {/* <Button variant="destructive" size="sm" onClick={
                            () => {setIsWithDrawDialogOpen(true)}
                        }>Withdraw</Button> */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                console.log(appliedJobs);
                // navigate("/jobs")
                setSelectedJobId(appliedJobs.job.jobId);
                setIsViewJobDetailsModalOpen(true);
              }}
            >
              View
            </Button>

            <Button
              // className="bg-dark-btn-gradient text-white border border-gray-500"
              disabled={!appliedJobs.canFollowUp}
              variant="default"
              size="sm"
              onClick={() => {
                setSelectedAppliedJobId(appliedJobs.id);
                setIsFollowUpDialogOpen(true);
              }}
            >
              Follow Up
            </Button>
          </div>
        );
      },
    },
  ];

  const handleOpenApplyJobDialog = (jobIdToApply: number) => {
    console.log("Can't apply to jobs you already applied");
  };

  const queryClient = useQueryClient();
  const sendFollowUpMutation = useMutation({
    mutationFn: _applicantJobService.sendFollowUpRequest,
    onSuccess: async (data) => {
      toast.success(data.message);
      await queryClient.invalidateQueries({
        queryKey: ["appliedJobs"],
      });
      await queryClient.refetchQueries({
        queryKey: ["appliedJobs"],
      });
      setIsFollowUpDialogOpen(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleFollowUp = () => {
    if (selectedAppliedJobId) {
      const jobApplicationIdToFollowUp: ISendFollowUpRequest = {
        appliedJobId: selectedAppliedJobId,
      };
      sendFollowUpMutation.mutate(jobApplicationIdToFollowUp);
    }
  };

  return (
    <div className="grid grid-cols-1  h-[calc(100vh-129px)] bg-background ">
      {/* Desktop view */}
      <div className="hidden md:block h-[calc(100vh-100px)] p-5 bg-background border border-border rounded">
        <div className="flex justify-between">
          <h3 className="text-lg font-medium mb-5">Applied Jobs</h3>

          <div className="flex gap-x-3">
            <Input
              className="w-[290px]"
              placeholder="Search Keyword"
              value={keyWordFilterInput}
              onChange={(e) => setKeywordFilterInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter"
                  ? setQueryParams({
                      ...queryParams,
                      keyword: keyWordFilterInput,
                    })
                  : null
              }
            />
            <Button
              onClick={() =>
                setQueryParams({
                  ...queryParams,
                  keyword: keyWordFilterInput,
                })
              }
            >
              <Search />
            </Button>
          </div>
        </div>

        {appliedJobs && (
          <DataTable
            columns={columns}
            queryParams={queryParams}
            data={appliedJobs.items}
            isLoading={false}
            onSortingChange={function (sorting: any): void {
              throw new Error("Function not implemented.");
            }}
            totalItems={appliedJobs.totalItems}
            handlePageSizeChange={handlePageSizeChange}
            handlePageSizeIndex={handlePageNumberChange}
            sorting={undefined}
            totalPages={appliedJobs.totalPages}
            mPageSize={appliedJobs.pageSize}
            mPageIndex={queryParams.pageNumber - 1}
            pageCount={appliedJobs.totalPages}
            tableHeight={null}
          />
        )}
      </div>

      {/* Mobile */}

      <ScrollArea
        className="md:hidden h-[calc(100vh-60px)]"
        viewportRef={viewportRef}
      >
        <div className="grid grid-cols-1 gap-4 px-2">
          {/* <div className="flex "></div> */}

          {appliedJobs &&
            appliedJobs.items.map((appliedJob, index) => (
              <AppliedJobCard
                key={appliedJob.id}
                appliedJobInfo={appliedJob}
                onViewJobDetail={(selectedAppliedJobId) => {
                  setSelectedJobId(selectedAppliedJobId);
                  setIsViewJobDetailsModalOpen(true);
                }}
                onSendFollowUp={(appliedJobId) => {
                  setSelectedAppliedJobId(appliedJobId);
                  setIsFollowUpDialogOpen(true);
                }}
              />
            ))}

          {/* Pagination for mobile view */}
          {appliedJobs && (
            <div className="flex justify-between items-center gap-4">
              <div className="flex flex-col w-[100px] text-xs font-medium ">
                <span>
                  Page {appliedJobs?.pageNumber} of {appliedJobs?.totalPages}
                </span>
                <span>
                  {appliedJobs.totalItems && appliedJobs.totalItems > 0 && (
                    <span>
                      <p className="text-xs text-primary font-semibold">
                        # of Jobs: {appliedJobs.totalItems}
                      </p>
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0 hover:text-primary hover:border-primary"
                  onClick={() =>
                    handlePageNumberChange(appliedJobs.pageNumber - 1)
                  }
                  disabled={!appliedJobs.hasPreviousPage}
                >
                  <span className="sr-only">Go to previous page</span>
                  <ChevronLeftIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-8 w-8 p-0 hover:text-primary hover:border-primary"
                  onClick={() =>
                    handlePageNumberChange(appliedJobs.pageNumber + 1)
                  }
                  disabled={!appliedJobs.hasNextPage}
                >
                  <span className="sr-only">Go to next page</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* <WithdrawDialog
        isOpen={isWithdrawDialogOpen}
        onOpenChange={setIsWithDrawDialogOpen}
        onWithdraw={() => setIsWithDrawDialogOpen(false)}
      /> */}
      {/* <ViewAppliedJobDialog
        isOpen={isViewJobDetailsModalOpen}
        onClose={setIsViewJobDetailsModalOpen}
      /> */}

      <JobDetailDialog
        isOpen={isViewJobDetailsModalOpen}
        jobIdToView={selectedJobId}
        onOpenChange={setIsViewJobDetailsModalOpen}
        onApplyJob={handleOpenApplyJobDialog}
      />

      <FollowupConfirmationDialog
        isOpen={isFollowUpDialogOpen}
        onOpenChange={setIsFollowUpDialogOpen}
        onConfirm={handleFollowUp}
        isPending={sendFollowUpMutation.isPending}
      />
    </div>
  );
};

export default AppliedJobs;
