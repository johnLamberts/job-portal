import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

import { formatDate } from "@/helpers/dateFormatter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowLeft, ArrowUpDown, Filter } from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";

import { Checkbox } from "@/components/ui/checkbox";
import ApplicantDetailModal from "./components/ApplicantDetails/ApplicantDetailModal";

import { useMutation, useQuery } from "@tanstack/react-query";

import { _clientjobService } from "@/services/client/AppliedApplicantsService";
import { IAppliedApplicantQueryParams } from "@/models/clientModels/queryModel/IAppliedApplicantQueryModel";
import {
  IAppliedApplicantResponse,
  IAppliedApplicantStatusCount,
  IDownloadApplicantResumeRequest,
} from "@/models/clientModels/IAppliedApplicant";
import DataTable from "@/client/shared/DataTable";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import DownloadSelectionDialog from "./components/DownloadSelectionDialog";
import { toast } from "sonner";
import UpdateApplicantStatusDialog from "./components/UpdateApplicantStatusDialog";
import { Input } from "@/components/ui/input";
import useDebounce from "@/hooks/use-debounce";
import { notificationApiBaseUrl } from "@/services/axiosInstance";
import * as signalR from "@microsoft/signalr";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { IRTUpdatedAppliedApplicantResponse } from "@/models/masterModels/RealTimeResponse/UpdatedMasterModel";
interface AppliedApplicantsProps {}
export interface AppliedApplicants {
  id: string;
  dateApplied: string;
  name: string;
  language: string[];
  nationality: string;
  currentSalary: string;
  expectedSalary: string;
  currentEmployer: string;
  location: string; // country (more of asian countries)
  availabilityToStart: string; //Immediate, After two weeks, after 1 month, add better choices
  status: "For Review" | "Rejected" | "Accepted" | "Invited";
}

const AppliedApplicants = ({}: AppliedApplicantsProps) => {
  // Get job id via route parameters
  const { jobId } = useParams<{ jobId?: string }>();

  // Convert jobId to a number
  const jobIdNumber = jobId ? parseInt(jobId, 10) : null;

  const navigate = useNavigate();

  useEffect(() => {
    // Optional: Check if it's a valid number
    if (!jobId || isNaN(jobIdNumber!)) {
      console.error("Invalid Job ID:", jobId);
      navigate("/client/posted-jobs");
      return;
    }
  }, [jobId]);

  const [queryParams, setQueryParams] = useState<IAppliedApplicantQueryParams>({
    keyword: "",
    status: "",
    languages: "",
    nationality: "",
    currentSalary: undefined,
    expectedSalary: undefined,
    currentEmployer: undefined,
    location: "",
    availabilityToStart: "",
    // For filtering date applied range
    dateAppliedStartRange: "",
    dateAppliedEndRange: "",

    // For pagination
    pageNumber: 1,
    pageSize: 10,
    sortBy: "",
    sortOrder: "desc",
  });

  // Holds  state of applicants
  const [applicants, setApplicants] = useState<IAppliedApplicantResponse[]>([]);

  // Fetch data from API
  const {
    data: appliedApplicants,
    isLoading,
    error,
  } = useQuery({
    queryFn: () =>
      _clientjobService.getAppliedApplicants(jobIdNumber, queryParams),
    queryKey: ["appliedApplicants", queryParams, jobId],
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    // Set applicant state
    if (appliedApplicants) {
      setApplicants(appliedApplicants.items);
    }
  }, [appliedApplicants, jobId]);

  const [jobTitle, setJobTitle] = useState<string>("");
  const {
    data: jobDetail,
    isJobDetailLoading,
    isFetchJobDetailError,
  } = useQuery({
    queryFn: () => _clientjobService.getJobDetailById(jobIdNumber),
    queryKey: ["job", jobId],
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (jobDetail) {
      setJobTitle(jobDetail.title);
    }
  }, [jobDetail]);

  const [isApplicantDetailsDialogOpen, setIsApplicantDetailsDialogOpen] =
    useState(false);

  const [applicantIdToView, setApplicantIdToView] = useState<string | null>(
    null
  );

  const [isUpdateStatusDialogOpen, setIsUpdateStatusDialogOpen] =
    useState(false);

  // state for tracking count summary (will be used for real time updates)
  const [countSummary, setCountSummary] =
    useState<IAppliedApplicantStatusCount>({
      forReviewCount: 0,
      invitedCount: 0,
      failedCount: 0,
      hiredCount: 0,
      activeFileCount: 0,
    });

  const {
    data: appliedCountSummary,
    isCountSummaryLoading,
    isCountSummaryError,
  } = useQuery({
    queryKey: ["statusCountSummary", jobId],
    queryFn: () =>
      _clientjobService.getAppliedStatusCountSummary(Number(jobId)),
  });

  useEffect(() => {
    if (appliedCountSummary) {
      setCountSummary(appliedCountSummary);
    }
  }, [appliedCountSummary]);

  // Tracking selected applicants for file to be downloaded
  const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);

  const [isDownloadSelectionModalOpen, setIsDownloadSelectionModalOpen] =
    useState(false);

  const downloadResumeMutation = useMutation({
    mutationFn: (param: {
      request: IDownloadApplicantResumeRequest;
      downloadType: "single" | "multiple";
      fileName: string;
    }) =>
      _clientjobService.downloadApplicantResume(
        param.request,
        param.downloadType,
        param.fileName
      ),
    onSuccess: (response) => {
      toast.success("Downloaded Successfully!");
    },
    onError: (error: any) => {
      toast.error(error.response.data.message);
    },
  });

  const handleOpenDownloadSelectionDialog = () => {
    setIsDownloadSelectionModalOpen(true);
  };

  const [resumeToDownloadOption, setResumeToDownloadOption] = useState<
    "auto" | "raw" | "both" | undefined
  >(undefined);

  const handleDownloadResume = (selectedOption: "auto" | "raw" | "both") => {
    setResumeToDownloadOption(selectedOption);
    console.log(jobTitle);
    const fileName = `${jobTitle}_ApplicantsResume_${new Date().toLocaleDateString(
      "en-US",
      {
        month: "numeric",
        day: "numeric",
        year: "numeric",
      }
    )}`;
    if (selectedOption == "auto") {
      const applicantResumeToDownload: IDownloadApplicantResumeRequest = {
        jobId: jobIdNumber,
        applicantIds: selectedApplicants,
        includeAutoGenerated: true,
        includeRawResume: false,
      };
      downloadResumeMutation.mutate({
        request: applicantResumeToDownload,
        downloadType: "multiple",
        fileName: fileName,
      });
    } else if (selectedOption == "raw") {
      const applicantResumeToDownload: IDownloadApplicantResumeRequest = {
        jobId: jobIdNumber,
        applicantIds: selectedApplicants,
        includeAutoGenerated: false,
        includeRawResume: true,
      };
      downloadResumeMutation.mutate({
        request: applicantResumeToDownload,
        downloadType: "multiple",
        fileName: fileName,
      });
    } else {
      const applicantResumeToDownload: IDownloadApplicantResumeRequest = {
        jobId: jobIdNumber,
        applicantIds: selectedApplicants,
        includeAutoGenerated: true,
        includeRawResume: true,
      };
      downloadResumeMutation.mutate({
        request: applicantResumeToDownload,
        downloadType: "multiple",
        fileName: fileName,
      });
    }
  };

  // Holds the ID of the applicant to be updated
  const [selectedApplicantToUpdate, setSelectedApplicantToUpdate] = useState<
    string | null
  >(null);

  const handleUpdateApplicantStatus = (selectedApplicantId: string) => {
    setSelectedApplicantToUpdate(selectedApplicantId);
    setIsUpdateStatusDialogOpen(true);
  };

  // Handling input filtering
  const handleQueryChange = (
    key: keyof IAppliedApplicantQueryParams,
    value: IAppliedApplicantQueryParams[typeof key]
  ) => {
    setQueryParams({ ...queryParams, [key]: value });
  };

  const [filterByKeywordValue, setFilterByKeywordValue] = useState("");
  const debouncedSearch = useDebounce(filterByKeywordValue, 2000);

  useEffect(() => {
    setQueryParams({ ...queryParams, keyword: debouncedSearch });
  }, [debouncedSearch]);

  // Handle pagination
  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageIndex });
  };

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const getStatusLabel = (status: string | undefined) => {
    switch (status) {
      case "ActiveFile":
        return "Active File";
      case "Applied":
        return "For Review";
      default:
        return status;
    }
  };

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  //   Subscribe to any UPDATE events in Applied Applicants
  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token

    const url = `${notificationApiBaseUrl}/chathub`;
    console.log("Url: ", url);
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${notificationApiBaseUrl}/chathub`, {
        accessTokenFactory: () => accessToken || "",
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log("Connected to signal R!"))
      .catch((err: any) => console.error("SingalR Connection Error: ", err));

    connection.on(
      "ReceiveUpdatedJobApplication",
      (res: IRTUpdatedAppliedApplicantResponse) => {
        console.log("After Receiving    from signal R: ", res);
        // Do the state update here
        if (countSummary) {
          setCountSummary((prev) => {
            return {
              ...prev,
              forReviewCount: prev.forReviewCount + 1,
            };
          });
        }

        setApplicants((prevItems) => {
          let updated = prevItems;

          if (res.eventResponseType === "CREATE") {
            // Add the item in the state array
            updated = [res, ...updated];
          }

          if (res.eventResponseType === "UPDATE") {
            //   Check if there is an item to be updated
            const exists = updated.some(
              (ap) => ap.applicantInformationId === res.applicantInformationId
            );

            if (exists) {
              // Update item in the state array
              updated = updated.map((ap) =>
                ap.applicantInformationId === res.applicantInformationId
                  ? res
                  : ap
              );
            } else {
              //Append item in the state array
              updated = [...updated, res];
            }
          }

          if (res.eventResponseType === "DELETE") {
            // Check if there is an item to be removed
            if (res.applicantInformationId) {
              updated = updated.filter(
                (ap) => ap.applicantInformationId !== res.applicantInformationId
              );
            }
          }

          return updated;
        });
      }
    );

    return () => {
      console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken]);

  const columns: ColumnDef<IAppliedApplicantResponse>[] = [
    {
      accessorKey: "select",
      header: ({ table }) => {
        const allSelected =
          selectedApplicants.length === appliedApplicants?.items.length;

        return (
          <div className="mr-3">
            <Checkbox
              checked={allSelected}
              id="selectAll"
              onCheckedChange={(isChecked) => {
                if (isChecked) {
                  const allRowsId: string[] = [];
                  appliedApplicants?.items.forEach((applicant) => {
                    allRowsId.push(applicant.applicantInformationId);
                  });
                  setSelectedApplicants(allRowsId);
                } else {
                  setSelectedApplicants([]);
                }
                table.toggleAllPageRowsSelected(!!isChecked);
              }}
            />
          </div>
        );
      },
      cell: ({ cell }) => {
        const rowApplicantInformationId =
          cell.row.original.applicantInformationId;

        return (
          <div>
            <Checkbox
              checked={selectedApplicants.includes(rowApplicantInformationId)}
              onCheckedChange={(isChecked) => {
                setSelectedApplicants((prev) => {
                  if (isChecked) {
                    return [...prev, rowApplicantInformationId];
                  } else {
                    return prev.filter(
                      (id) => id !== rowApplicantInformationId
                    );
                  }
                });
                cell.row.toggleSelected(!!isChecked);
              }}
            />
          </div>
        );
      },
    },
    {
      accessorKey: "dateApplied",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "date-applied",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Date Applied
          <ArrowUpDown />
        </Button>
      ),
      cell: (info) => (
        <p className="text-center">
          {formatDate(info.row.original.dateApplied)}
        </p>
      ),
    },
    {
      accessorKey: "name",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "name",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Name
          <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex  gap-2 w-full">
          <span className="font-semibold">
            {row.original.applicant.firstName} {row.original.applicant.lastName}
          </span>
        </div>
      ),
    },

    {
      accessorKey: "language",
      header: () => <p className="text-center">Languages</p>,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-x-2 items-center">
          {row.original.applicant.languages.map((lang, index) => (
            <p key={lang}>
              {lang}
              {row.original.applicant.languages.length > index + 1 ? ", " : ""}
            </p>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "applicant.nationality",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "nationality",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Nationality
          <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.original.applicant.nationality}</div>
      ),
    },
    {
      accessorKey: "applicant.currentSalary",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "current-salary",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Current Salary
          <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <p className="text-center">
          {row.original.applicant.currentSalary
            ? formatToCurrency(
                row.original.applicant.currentSalary,
                row.original.applicant.currentSalaryCurrency
              )
            : 0}
        </p>
      ),
    },
    {
      accessorKey: "applicant.expectedSalary",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "expected-salary",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Expected Salary
          <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <p className="text-center">
          {row.original.applicant.expectedSalary
            ? formatToCurrency(
                row.original.applicant.expectedSalary,
                row.original.applicant.expectedSalaryCurrency
              )
            : 0}
        </p>
      ),
    },
    {
      accessorKey: "applicant.currentEmployer",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "current-employer",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Current Employer
          <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <p className="text-center">{row.original.applicant.currentEmployer}</p>
      ),
    },
    {
      accessorKey: "location",
      header: () => (
        <Button
          variant="ghost"
          onClick={() => {
            setQueryParams({
              ...queryParams,
              sortBy: "location",
              sortOrder: queryParams.sortOrder == "desc" ? "asc" : "desc",
            });
          }}
        >
          Location
          <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <p className="text-center">{row.original.applicant.location}</p>
      ),
    },
    // {
    //   accessorKey: "availabilityToStart",
    //   header: "Availability to Start",
    //   cell: (info) => info.getValue(),
    // },
    {
      accessorKey: "status",
      header: () => {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-fit">
                Status <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-popover rounded shadow-sm shadow-muted">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup
                value={queryParams.status}
                onValueChange={(val) => handleQueryChange("status", val)}
              >
                <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Applied">
                  For Review
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Invited">
                  Invited
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Hired">
                  Hired
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="ActiveFile">
                  Active File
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
        const status = row.original.status;
        if (status === "Applied") {
          return (
            <div className="flex justify-center w-fit text-xs font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800 border border-border">
              {getStatusLabel(status)}
            </div>
          );
        } else if (status === "Invited") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800 border border-border">
              {getStatusLabel(status)}
            </div>
          );
        } else if (status === "Hired") {
          return (
            <div className="text-xs font-semibold w-fit rounded p-1 px-2 bg-green-100 text-green-800 border border-border">
              {getStatusLabel(status)}
            </div>
          );
        } else if (status === "ActiveFile") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-purple-200 text-puple-800 border border-border">
              {getStatusLabel(status)}
            </div>
          );
        }
        return (
          <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800 border border-border">
            {getStatusLabel(status)}
          </div>
        );
      },
    },
    {
      accessorKey: "actions",
      header: () => <div className="text-center mx-6">Actions</div>,
      cell: ({ row }) => (
        <div className="flex  items-center justify-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsApplicantDetailsDialogOpen(true);
              setApplicantIdToView(row.original.applicantInformationId);
            }}
          >
            View
          </Button>
          <Button
            size="sm"
            onClick={() =>
              handleUpdateApplicantStatus(row.original.applicantInformationId)
            }
          >
            Update
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-3 w-full rounded bg-background flex flex-col gap-y-2">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <Button variant={"ghost"} onClick={() => navigate(-1)}>
            <ArrowLeft />
          </Button>

          <h3 className="text-xl font-semibold">
            Applicants for {jobDetail && jobDetail.title}
          </h3>
        </div>
        {countSummary && (
          <div className="flex items-center gap-x-4">
            <div className="min-w-[100px] flex flex-col justify-center items-center gap-1 bg-green-100 border border-green-700 p-3 rounded-lg">
              <h4 className="text-sm">For Review</h4>
              <p className="text-2xl font-bold">
                {countSummary.forReviewCount}
              </p>
            </div>
            <div className="min-w-[100px] flex flex-col justify-center items-center gap-1 bg-green-100 border border-green-700 p-3 rounded-lg">
              <h4 className="text-sm">Invited</h4>
              <p className="text-2xl font-bold">{countSummary.invitedCount}</p>
            </div>
            <div className="min-w-[100px] flex flex-col justify-center items-center gap-1 bg-green-100 border border-green-700 p-3 rounded-lg">
              <h4 className="text-sm">Failed</h4>
              <p className="text-2xl font-bold">{countSummary.failedCount}</p>
            </div>
            <div className="min-w-[100px] flex flex-col justify-center items-center gap-1 bg-green-100 border border-green-700 p-3 rounded-lg">
              <h4 className="text-sm">Hired</h4>
              <p className="text-2xl font-bold">{countSummary.hiredCount}</p>
            </div>
            <div className="min-w-[100px] flex flex-col justify-center items-center gap-1 bg-green-100 border border-green-700 p-3 rounded-lg">
              <h4 className="text-sm">Active File</h4>
              <p className="text-2xl font-bold">
                {countSummary.activeFileCount}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="w-full flex items-center justify-between">
        <Input
          type="text"
          className="max-w-60"
          placeholder="Filter by keywords..."
          onChange={(e) => setFilterByKeywordValue(e.target.value)}
        />

        <Button
          disabled={selectedApplicants.length === 0}
          onClick={handleOpenDownloadSelectionDialog}
        >
          Download Resume
        </Button>
      </div>

      {appliedApplicants && (
        <DataTable
          data={applicants}
          columns={columns}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
          }}
          sorting={undefined}
          pagination={{
            pageSize: appliedApplicants.pageSize,
            pageIndex: appliedApplicants.pageNumber,
            pageCount: appliedApplicants.totalPages,
            hasNextPage: appliedApplicants.hasNextPage,
            hasPreviousPage: appliedApplicants.hasPreviousPage,
          }}
          pageCount={0}
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handlePageIndexChange}
          className="h-[calc(100vh-300px)]"
          tableHeight={null}
        ></DataTable>
      )}

      <DownloadSelectionDialog
        isOpen={isDownloadSelectionModalOpen}
        onOpenChange={setIsDownloadSelectionModalOpen}
        onSelectDownloadOption={handleDownloadResume}
        selectedOption={resumeToDownloadOption}
        isDownloading={downloadResumeMutation.isPending}
      />
      <ApplicantDetailModal
        isOpen={isApplicantDetailsDialogOpen}
        onOpenChange={setIsApplicantDetailsDialogOpen}
        jobId={jobIdNumber}
        applicantIdToView={applicantIdToView}
        jobTitle={jobTitle}
      />

      <UpdateApplicantStatusDialog
        isOpen={isUpdateStatusDialogOpen}
        onOpenChange={setIsUpdateStatusDialogOpen}
        jobId={jobIdNumber}
        jobTitle={jobTitle}
        applicantIdToUpdate={selectedApplicantToUpdate}
      />
    </div>
  );
};
export default AppliedApplicants;
