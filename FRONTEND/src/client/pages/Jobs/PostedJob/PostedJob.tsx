import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";

import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { IPostedJobQueryParams } from "@/models/clientModels/queryModel/IPostedJobQueryModel";
import { _clientjobService } from "@/services/client/JobService";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import DataTable from "@/client/shared/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "date-fns";

import JobDetailDialog from "./components/JobDetailDialog";
import {
  ArrowUpDown,
  Briefcase,
  Edit,
  StopCircle,
  Check,
  Eye,
} from "lucide-react";
import useDebounce from "@/hooks/use-debounce";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import StopJobAdDialog from "./components/StopJobAdDialog";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { _creditService } from "@/services/client/Credit/CreditService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { notificationApiBaseUrl } from "@/services/axiosInstance";
import * as signalR from "@microsoft/signalr";
import { IRTUpdatedJobItemStatusResponse } from "@/models/masterModels/RealTimeResponse/UpdatedMasterModel";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import BuyPackageButton from "../components/BuyPackageButton";
import JobAdvertisementButton from "../components/JobAdvertisementButton";

interface PostJobsData {
  id: string;
  jobTitle: string;
  location: string;
  workType: string;
  requiredSkills: string[];
  paragraph: string;
  jobSummary: string;
  expirationDate: Date;
  datePosted: Date;
  imgUrl: string;
  viewsCount: number;
  saveCount: number;
  appliedCount: number;
}

export default function PostedJobs() {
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

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  const {
    data: Jobs,
    isLoading,
    refetch: refetchJobAd,
  } = useQuery({
    queryFn: async () => await _clientjobService.getJobs(queryParams),
    queryKey: ["postedJobs", queryParams],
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

  const [isStopStartJobDialogOpen, setIsStopStartJobDialogOpen] = useState({
    open: false,
    jobId: 0,
  });
  const [isSetStatus, setIsStatus] = useState<number | null>(null);

  const mutation = useMutation({
    mutationFn: (id: number) => _clientjobService.changeStatusJobAd(id),
    onSuccess: async (response) => {
      console.log(response);
      toast.success(
        `Job Ad Successfully ${response.status == 1 ? "Activated" : "Stopped"}`
      );
      refetchJobAd();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleJobAdStartStop = (id: number) => {
    mutation.mutate(id);
  };

  const {
    data: activeCredits,
    isActiveCreditsLoading,
    activeCreditsError,
  } = useQuery({
    queryKey: ["jobAdCredits"],
    queryFn: _creditService.getActiveCredits,
  });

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

  const [filterByJobTitle, setFilterByJobTitle] = useState<string>("");

  const debouncedSearch = useDebounce(filterByJobTitle, 1000);

  useEffect(() => {
    setQueryParams({ ...queryParams, jobName: debouncedSearch });
  }, [debouncedSearch]);

  // Subscribe in real-time updates on Job Status (is suspended or not)
  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token

    const url = `${notificationApiBaseUrl}/chathub`;
    console.log("Url: ", url);

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(url, {
        accessTokenFactory: () => accessToken || "",
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log("Connected to SignalR!"))
      .catch((err: any) => console.error("SignalR Connection Error: ", err));

    connection.on(
      "ReceiveUpdatedJobStatus",
      (res: IRTUpdatedJobItemStatusResponse) => {
        console.log("After Receiving from SignalR: ", res);

        // Basic guard – ignore empty/invalid payloads
        if (!res || !res.jobId || !res.eventResponseType) {
          console.warn("Invalid job status response:", res);
          return;
        }

        setPostedJobs((prevItems) => {
          let updated = [...prevItems!.items]; // clone state

          if (res.eventResponseType === "UPDATE") {
            const index = updated.findIndex((job) => job.id === res.jobId);

            if (index !== -1) {
              // only update existing, do NOT append
              updated[index] = {
                ...updated[index],
                isSuspended: res.isSuspended,
              };
            }
          }

          if (res.eventResponseType === "DELETE") {
            updated = updated.filter((item) => item.id !== res.jobId);
          }

          return { ...prevItems, items: updated };
        });
      }
    );

    return () => {
      console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken, notificationApiBaseUrl]);

  const handleQueryChange = (
    key: keyof IPostedJobQueryParams,
    value: IPostedJobQueryParams[typeof key]
  ) => {
    if (key == "jobName") {
    }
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
                    sortBy: "jop-title",
                  });
            }}
          >
            Job Title <ArrowUpDown />
          </Button>
        </div>
      ),
      cell: ({ row }) => <p className="text-left">{row.original.title}</p>,
    },
    {
      accessorKey: "workLocation",
      header: () => (
        <div className="flex justify-start flex-wrap">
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
        <p className="text-left text-wrap">{row.original.workLocation}</p>
      ),
    },
    {
      accessorKey: "setup",
      header: () => (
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
      ),
      cell: ({ row }) => <p className="text-center">{row.original.setup}</p>,
    },

    {
      accessorKey: "datePosted",
      header: () => (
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
      ),
      cell: ({ row }) => (
        <p className="text-center">
          {row.original.createDate
            ? formatDate(new Date(row.original.createDate), "MMM dd, yyyy")
            : ""}
        </p>
      ),
    },

    {
      accessorKey: "expirationDate",
      header: () => (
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
            className={
              isExpired
                ? "text-red-600"
                : isExpiringSoon
                ? "text-orange-500"
                : ""
            }
          >
            <p className="text-center">
              {expirationDate
                ? formatDate(new Date(expirationDate), "MMM dd, yyyy")
                : "N/A"}
            </p>
          </div>
        );
      },
    },

    {
      accessorKey: "viewsCount",
      header: () => (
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
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.original.totalViewCount}</div>
      ),
    },

    {
      accessorKey: "saveCount",
      header: () => (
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
        return (
          <div className="flex flex-col gap-y-1">
            <Badge
              className={
                status == 1 && !isSuspended
                  ? "bg-green-600 text-white hover:bg-green-600"
                  : status == 1 && isSuspended
                  ? "bg-amber-400 text-black hover:bg-amber-400"
                  : "bg-red-600 text-white hover:bg-red-600"
              }
            >
              {status == 1 && !isSuspended
                ? "Active"
                : status == 1 && isSuspended
                ? "Suspended"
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
                    <Button
                      className="border border-input"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setJobIdToView(jobRow.id);
                        setIsViewJobDetailDialogOpen(true);
                        navigate(`/client/edit-job-posting/${row.original.id}`);
                      }}
                      disabled={row.original.canBeEdited ? false : true}
                    >
                      <Edit />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-sky-500">
                    <p className="font-semibold">Edit</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
            {jobRow.status == 1 ? (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className="border border-input"
                        size="sm"
                        variant="destructive"
                        disabled={jobRow.isSuspended}
                        onClick={() => {
                          setIsStopStartJobDialogOpen({
                            open: true,
                            jobId: row.original.id,
                          });
                          setIsStatus(row.original.status);
                        }}
                      >
                        <StopCircle />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-sky-500">
                      <p className="font-semibold">Stop</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            ) : (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className="border border-input"
                        size="sm"
                        variant="default"
                        onClick={() => {
                          setIsStopStartJobDialogOpen({
                            open: true,
                            jobId: row.original.id,
                          });
                          setIsStatus(row.original.status);
                        }}
                      >
                        <Check />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="bg-sky-500">
                      <p className="font-semibold">Activate</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex justify-between items-center grid-cols-2 mt-4">
        <div className="flex items-center gap-x-2">
          <Briefcase className="text-green-500" />
          <h2 className="text-xl font-semibold text-green-500">JOB AD</h2>
          <span className="text-sm text-gray-500">Active Advertisement</span>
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
          onChange={(e) => {
            setFilterByJobTitle(e.target.value);
          }}
          className="flex max-w-[250px] "
        />

        {/* <Button
              onClick={() => handleQueryChange("jobName", filterByJobTitle)}
            >
              Filter
            </Button> */}
      </div>

      {/* <CardJobs data={sampleData}/> */}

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
          (postedJobs?.items.length || 0) / queryParams.pageSize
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

      <JobDetailDialog
        isOpen={isViewJobDetailDialogOpen}
        onOpenChange={setIsViewJobDetailDialogOpen}
        jobIdToView={jobIdToView}
      />
      <StopJobAdDialog
        isOpen={isStopStartJobDialogOpen.open}
        onOpenChange={(open) =>
          setIsStopStartJobDialogOpen({
            open,
            jobId: 0,
          })
        }
        onRemove={() => {
          handleJobAdStartStop(isStopStartJobDialogOpen.jobId);
          setIsStopStartJobDialogOpen({ open: false, jobId: 0 });
        }}
        status={isSetStatus}
      />
    </div>
  );
}
