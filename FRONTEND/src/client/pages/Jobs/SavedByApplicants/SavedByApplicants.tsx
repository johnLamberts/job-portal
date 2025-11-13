//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Jason Labenia
//[Recent]
//--Date: 2025-09-15
//--Name: Jason Labenia
//--Purpose
//Change note(version):
//--0.0[25-09-15];

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

import { ArrowLeft, ChevronDown } from "lucide-react";

import { Navigate, useNavigate, useParams } from "react-router-dom";

import { useMutation, useQuery } from "@tanstack/react-query";

import { _clientjobService } from "@/services/client/AppliedApplicantsService";
import { IAppliedApplicantQueryParams } from "@/models/clientModels/queryModel/IAppliedApplicantQueryModel";
import { IDownloadApplicantResumeRequest } from "@/models/clientModels/IAppliedApplicant";
import DataTable from "@/client/shared/DataTable";

import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import useDebounce from "@/hooks/use-debounce";
import { IPaginatedQueryParams } from "@/models/applicantModels/queryModels/IPaginatedQueryModel";
import { IApplicantWhoSavedJob } from "@/models/clientModels/Job/IApplicantsWhoSavedJob";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { Badge } from "@/components/ui/badge";
import { AxiosError } from "axios";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import ScoutedApplicantPreview from "../../ScoutApplicant/components/ScoutedApplicantPreview";
import SendEmail from "../../ScoutApplicant/components/SendEmail";

interface HandleSelectRowProps {
  isChecked: boolean;
  applicantId: string;
}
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

const SavedByApplicants = () => {
  //upd-[Jason L. 20250916] -------For Filter Funcitonality ----------
  type Filters = {
    nationality: string;
    gender: string;
    country: string;
    languages: string[];
    skill: string;
    JobExperience: string;
  };
  type FiltersCondition = { FilterCondition: string };
  const [inputKey, setInputKey] = useState<string>("");
  const [keysanitizedInput, setKeysanitizedInput] = useState<string>("");
  const [activeFilters, setActiveFilters] = useState<any>({});
  const [pageIndex, setPageIndex] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("CreateDate");
  const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);
  const [filters, setFilters] = useState<Filters>({
    nationality: "",
    gender: "",
    country: "",
    languages: [],
    skill: "",
    JobExperience: "",
  });
  const [activecondition, setActiveCondition] = useState<FiltersCondition>({
    FilterCondition: "OR",
  });
  const [condition, setCondition] = useState<any>({});
  const [filterByNameValue, setFilterByNameValue] = useState("");
  const debouncedSearch = useDebounce(filterByNameValue, 2000);
  const [isApplicantDetailsDialogOpen, setIsApplicantDetailsDialogOpen] =
    useState(false);
  const [applicantIdToView, setApplicantIdToView] = useState<string | null>(
    null
  );
  const [selectedSavedJob, setSelectedSavedJob] = useState<number[]>([]);
  const [isDownloadSelectionModalOpen, setIsDownloadSelectionModalOpen] =
    useState(false);
  const [applicantCount, setApplicantCount] = useState(0);
  const [isSendEmailDialogOpen, setIsSendEmailDialogOpen] = useState(false);
  // const [selectedApplicantId, setSelectedApplicantId] = useState<string[]>([]);
  const [scoutApplicantCredits, setScoutApplicantCredits] = useState<number>(0);
  const [scoutApplicantConsumedCredits, setScoutApplicantConsumedCredits] =
    useState<number>(0);
  const [applicantId, setApplicantId] = useState<string>("");
  const [responseStatus, setResponseStatus] = useState<string>("");
  //--------------------------------------------------------
  // [#-Handles Check Box behaviour]
  //--------------------------------------------------------
  const handleSelectRow = ({
    isChecked,
    applicantId,
  }: HandleSelectRowProps) => {
    setSelectedApplicants((prev) =>
      isChecked ? [...prev, applicantId] : prev.filter((e) => e !== applicantId)
    );
  };

  const handleSelectAll = (
    isChecked: boolean,
    rows: { original: { candidateInformation: { applicantId: string } } }[]
  ) => {
    if (isChecked) {
      const allApplicantIds = rows.map(
        (row) => row.original.candidateInformation.applicantId
      );
      setSelectedApplicants(allApplicantIds);
      // console.log(allApplicantIds);
    } else {
      setSelectedApplicants([]);
    }
  };

  //--------------------------------------------------------
  // [#-Handles Search input box and button  behaviour]
  //--------------------------------------------------------
  //Utility:
  // keep only letters, numbers, and space
  const funcSanitizeInput = (value: string): string => {
    let clean = value.replace(/<[^>]*>?/gm, ""); // strip tags
    clean = clean.replace(/[^a-zA-Z0-9 ]/g, ""); // allow only safe chars
    return clean.trim();
  };
  //check if input has characters
  const fnNotEmptyOrNull = (value: string): boolean => {
    return value.trim().length > 0;
  };
  // Handle input: store full value + keywords array
  const handleInputChange = (rawValue: string) => {
    setInputKey(rawValue);
  };

  // Handle input: Single value only
  const handleFilterCondition = (value: string) => {
    setActiveCondition((prev) => ({
      ...prev,
      FilterCondition: value,
    }));
  };

  const handleBtnSearch_Click = useCallback(() => {
    const validInputRegex = /^[A-Za-z0-9 ]*$/;
    const validInput = validInputRegex.test(inputKey);

    if (!fnNotEmptyOrNull(inputKey)) {
      toast.error("Please enter some text before searching.");
      return;
    }

    if (!validInput) {
      toast.error("Please enter valid inputs. Letters and numbers only.");
      return;
    }

    let searchKey: string = "";
    //Use radio button value to control keyword splitting
    if (activecondition.FilterCondition === "AND") {
      //treat whole input as one keyword
      searchKey = inputKey;
    } else if (activecondition.FilterCondition === "OR") {
      //split into multiple words
      let strArray: string[] = [];
      strArray = inputKey.split(/\s+/).filter(Boolean);
      searchKey = strArray.join(","); // join with commas
    }

    console.log("This is the input Keyword: ", inputKey);
    console.log("Final Active Condition:", activecondition.FilterCondition);
    console.log("Final Active searchKey Key:", searchKey);

    setQueryParams((prev) => ({
      ...prev,
      searchTerm: searchKey,
      filterCondition: activecondition.FilterCondition,
    }));
  }, [inputKey, activecondition]); //Empty dependency array: Function is only created once

  // It will only run when `queryParams` changes.
  // useEffect(() => {
  // Update state
  // setQueryParams((prev) => ({
  // ...prev,
  // searchTerm: treatedKeywords,
  // filterCondition: activecondition.FilterCondition,
  // }));
  // }, [treatedKeywords, activecondition.FilterCondition]);

  //--------------------------------------------------------
  // [#-Handles Data table loading  behaviour]
  //--------------------------------------------------------
  // Get job id via route parameters
  const { jobId } = useParams<{ jobId?: string }>();
  console.log("jobId", jobId);
  const [savedJobId, setSavedJobId] = useState<string | null>(null);
  useEffect(() => {
    if (jobId) setSavedJobId(jobId);
  }, [jobId]);
  // Convert jobId to a number
  const jobIdNumber = jobId ? parseInt(jobId, 10) : null;

  const navigate = useNavigate();

  // Optional: Check if it's a valid number
  if (jobId && isNaN(jobIdNumber!)) {
    // console.error("Invalid Job ID:", jobId);
    navigate("/client/posted-jobs");
  }

  const [queryParams, setQueryParams] = useState<IPaginatedQueryParams>({
    searchTerm: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "",
    sortOrder: "desc",
    filterCondition: "",
  });

  //--------------------------------------------------------
  // [#- APIS]
  //--------------------------------------------------------
  // Fetch data from API
  const {
    data: applicantsWhoSaved,
    isLoading,
    error,
  } = useQuery({
    queryFn: () =>
      _clientjobService.getApplicantsWhoSaved(jobIdNumber, queryParams),
    queryKey: ["applicantsWhoSaved", queryParams, jobId],
    refetchOnWindowFocus: false,
  });

  const {
    data: jobDetail,
    isJobDetailLoading,
    isFetchJobDetailError,
  } = useQuery({
    queryFn: () => _clientjobService.getJobDetailById(jobIdNumber),
    queryKey: ["job", jobId],
    refetchOnWindowFocus: false,
  });

  const savedJobApplicant = useQuery({
    queryFn: () =>
      _scoutApplicantService.getScoutedApplicantById({
        applicantId: applicantIdToView,
        isSavedByApplicant: true,
      }),
    queryKey: ["savedJobApplicant", applicantIdToView],
    refetchOnWindowFocus: false,
    enabled: applicantIdToView != null,
  });

  const { data: creditCount, refetch: refetchCreditCount } = useQuery({
    queryFn: async () => {
      const response = await _scoutApplicantService.getScoutApplicantCredits();

      return response;
    },
    queryKey: ["scoutApplicantCredits"],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  const [isSendScoutEmailDialogOpen, setIsSendScoutEmailDialogOpen] =
    useState(false);
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(
    null
  );

  const handleSendScoutEmailRequest = (selectedApplicantId: string) => {
    setSelectedApplicantId(selectedApplicantId);
    setIsSendScoutEmailDialogOpen(true);
    setSavedJobId(jobId);
  };
  useEffect(() => {
    if (creditCount) {
      setScoutApplicantCredits(creditCount.creditsCount);
      setScoutApplicantConsumedCredits(creditCount.consumedCredits);
    }
  });
  //--------------------------------------------------------
  // [#- Use Mutate]
  //--------------------------------------------------------
  //Download

  const downloadResumeMutation = useMutation({
    mutationFn: _clientjobService.downloadApplicantResume,
    onSuccess: (response) => {
      toast.success("Downloaded Successfully!");
    },
    onError: (error: any) => {
      toast.error(error.response.data.message);
    },
  });
  //Filter button
  const filterMutation = useMutation({
    mutationFn: ({ jobId, params }: { jobId: any; params: any }) => {
      console.log("👉 MUTATION CALLED WITH:", { jobId, params }); // ✅ log here
      return _clientjobService.getApplicantsWhoSaved(jobId, params);
    },
    onSuccess: (data) => {
      console.log("✅ Mutation Success, Filtered Data:", data);
    },
    onError: (error: any) => {
      console.error("❌ Mutation Error:", error.message);
    },
  });

  //--------------------------------------------------------
  // [#- Callback]
  //--------------------------------------------------------
  //--------------------------------------------------------
  // [#- UseEffect]
  //--------------------------------------------------------

  useEffect(() => {
    setQueryParams({ ...queryParams, searchTerm: debouncedSearch });
  }, [debouncedSearch]);

  //--------------------------------------------------------
  // [#- Events Handlers]
  //--------------------------------------------------------
  // Handle pagination
  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageIndex });
  };

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const handleDownloadResume = (selectedOption: "auto" | "raw" | "both") => {
    if (selectedOption == "auto") {
      const applicantResumeToDownload: IDownloadApplicantResumeRequest = {
        jobId: jobIdNumber,
        applicantIds: selectedApplicants,
        includeAutoGenerated: true,
        includeRawResume: false,
      };
      downloadResumeMutation.mutate(applicantResumeToDownload);
    } else if (selectedOption == "raw") {
      const applicantResumeToDownload: IDownloadApplicantResumeRequest = {
        jobId: jobIdNumber,
        applicantIds: selectedApplicants,
        includeAutoGenerated: false,
        includeRawResume: true,
      };
      downloadResumeMutation.mutate(applicantResumeToDownload);
    } else {
      const applicantResumeToDownload: IDownloadApplicantResumeRequest = {
        jobId: jobIdNumber,
        applicantIds: selectedApplicants,
        includeAutoGenerated: true,
        includeRawResume: true,
      };
      downloadResumeMutation.mutate(applicantResumeToDownload);
    }
  };

  // Handling input filtering
  const handleQueryChange = (
    key: keyof IAppliedApplicantQueryParams,
    value: IAppliedApplicantQueryParams[typeof key]
  ) => {
    setQueryParams({ ...queryParams, [key]: value });
  };

  //--------------------------------------------------------
  // [#- Table Data]
  //--------------------------------------------------------
  const columns: ColumnDef<IApplicantWhoSavedJob>[] = [
    {
      accessorKey: "select",
      header: ({ table }) => {
        const allRows = table.getRowModel().rows;

        // Filter rows that are selectable (no responseStatus present)
        const selectableRows = allRows.filter(
          (row) =>
            !(row.original.scoutInformation || []).some(
              (s) => s.responseStatus != null // disable if any response exists
            )
        );

        const isAllSelected =
          selectableRows.length > 0 &&
          selectableRows.every((row) =>
            selectedApplicants.includes(
              row.original.candidateInformation.applicantId
            )
          );

        const disableSelectAll = selectableRows.length === 0;

        return (
          <div className="mr-3">
            <Checkbox
              id="selectAll"
              checked={isAllSelected} // ✅ Checked only if all selectable rows are selected
              disabled={disableSelectAll} // ✅ Disabled if no selectable rows
              onCheckedChange={
                (isChecked) => handleSelectAll(!!isChecked, selectableRows) // only select selectable rows
              }
            />
          </div>
        );
      },

      cell: ({ row }) => {
        const scoutInfo = row.original.scoutInformation || [];

        // Disable if any scout has a responseStatus (not null or undefined)
        const disableCheckbox = scoutInfo.some((s) => s.responseStatus != null);

        return (
          <div>
            <Checkbox
              checked={selectedApplicants.includes(
                row.original.candidateInformation.applicantId
              )}
              disabled={disableCheckbox} // ✅ Disabled if responseStatus exists
              onCheckedChange={(isChecked) =>
                handleSelectRow({
                  isChecked: !!isChecked,
                  applicantId: row.original.candidateInformation.applicantId,
                })
              }
            />
          </div>
        );
      },
    },
    {
      accessorKey: "candidateDetails",
      header: () => {
        return <div className="text-center font-bold">Candidate Details</div>;
      },
      cell: ({ row }) => {
        const candidateDetails = row.original.candidateInformation;
        return (
          <div className="grid grid-cols-2 gap-x-2 text-left text-secondary-foreground">
            <span className="text-muted-foreground  text-sm  text-left">
              Nationality:
            </span>{" "}
            <span className="text-muted-foreground  text-sm  text-left">
              {candidateDetails.nationality}
            </span>
            <span className="text-muted-foreground  text-sm  text-left">
              Gender:
            </span>{" "}
            <span className="text-muted-foreground  text-sm  text-left">
              {candidateDetails.gender}
            </span>
            <p className="text-muted-foreground  text-sm  text-left">
              Expected Salary
            </p>
            <p className="text-muted-foreground text-sm  text-left">
              {candidateDetails.expectedSalaryRangeFrom
                ? formatToCurrency(
                    candidateDetails.expectedSalaryRangeFrom,
                    candidateDetails.expectedSalaryCurrency
                  )
                : "N/A"}{" "}
              -{" "}
              {candidateDetails.expectedSalaryRangeTo
                ? formatToCurrency(
                    candidateDetails.expectedSalaryRangeTo,
                    candidateDetails.expectedSalaryCurrency
                  )
                : "N/A"}
            </p>
          </div>
        );
      },
    },

    {
      accessorKey: "candidateInformation",
      header: () => {
        return <div className="text-center font-bold">Country</div>;
      },
      cell: ({ row }) => {
        return (
          <p className="text-muted-foreground text-sm  text-left">
            {row.original.candidateInformation.country}
          </p>
        );
      },
    },

    {
      accessorKey: "languages",
      header: () => {
        return <div className="text-center font-bold">Languages</div>;
      },
      cell: ({ row }) => {
        const languages = row.original.languages.join(", ");

        return (
          <div className="text-muted-foreground text-sm  text-left ml-10">
            {languages}
          </div>
        );
      },
    },

    {
      accessorKey: "workExperience",
      header: () => {
        return <div className="text-center font-bold">Work Experience</div>;
      },
      cell: ({ row }) => {
        const workExperiences = row.original.workExperiences;

        return (
          <div className="text-muted-foreground text-sm  text-left ml-10">
            {workExperiences.join(", ")}
          </div>
        );
      },
    },

    // {
    //   accessorKey: "bio",
    //   header: ({ header }) => {
    //     return <h3 className="w-fit">Bio</h3>;
    //   },
    //   cell: (info) => (
    //     <div className="w-3/4 line-clamp-2 text-sm text-secondary-foreground">
    //       {info.getValue()}
    //     </div>
    //   ),
    // },
    {
      accessorKey: "skills",
      header: () => {
        return <div className="text-center font-bold">Skills</div>;
      },
      cell: ({ row }) => {
        const skills = row.original.skills;
        return (
          <div className="grid grid-cols gap-3  text-secondary-foreground w-">
            <div className="text-muted-foreground text-sm  text-center ml-10">
              {skills.map((skill, index) => (
                <Badge
                  variant="outline"
                  key={index}
                  className="text-xs font-normal"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        );
      },
    },

    // {
    //   accessorKey: "lastActive",
    //   header: "Last Active",
    //   cell: ({ row }) => (
    //     <span className="text-center font-semibold text-muted-foreground">
    //       {3}
    //     </span>
    //   ),
    // },
    {
      accessorKey: "actions",
      header: () => <div className="text-center font-bold mx-6">Actions</div>,
      cell: ({ cell }) => {
        const scoutInfo = cell.row.original.scoutInformation || [];
        const validStatuses = new Set([0, 1, 2, 3]);
        const responseStatus = scoutInfo.some((s) =>
          validStatuses.has(s.responseStatus)
        );
        return (
          <div className="flex flex-col items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                //setIsScoutedApplicantPreviewOpen(true);
                setIsApplicantDetailsDialogOpen(true);
                setApplicantIdToView(
                  cell.row.original.candidateInformation.applicantId
                );
              }}
            >
              {responseStatus ? "Scouted" : "View"}
            </Button>
          </div>
        );
      },
    },
  ];

  if (error) {
    const axiosError = error as AxiosError;

    if (axiosError.response?.status == 401) {
      return <Navigate to={"/client/401"} />;
    } else {
      return <Navigate to={"/not-found"} />;
    }
  }
  console.log("hehehe", applicantsWhoSaved);
  return (
    <div className="p-3 w-full rounded bg-background flex flex-col gap-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Button variant={"ghost"} onClick={() => navigate(-1)}>
            <ArrowLeft />
          </Button>

          <h3 className="text-xl font-semibold">
            Applicants who Saved the Posted Job {"( "}{" "}
            {jobDetail && jobDetail.title} {")"}
          </h3>
        </div>
      </div>
      <div className="flex justify-between items-center  mt-1">
        <div className="mt-1 ml-1">
          <p className="text-muted-foreground text-sm ">
            You have{" "}
            {/* <span className="font-bold">{scoutApplicantCredits}</span> Scout */}
            <span className="font-bold">{scoutApplicantCredits}</span> Scout
            Credits remaining
          </p>
        </div>
      </div>
      {/* Section: Search & Filters */}
      <div className="flex flex-col">
        <div className="flex justify-between items-center mb-2 mt-1 gap-x-10">
          <div className="flex items-center space-x-2 mt-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  disabled={applicantsWhoSaved?.totalItems === 0}
                  className="flex items-center gap-1"
                >
                  Scout
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  disabled={selectedApplicants.length === 0}
                  onClick={() => {
                    // Open send email modal for selected rows
                    setApplicantCount(selectedApplicants.length);
                    setTimeout(() => {
                      setIsSendScoutEmailDialogOpen(true);
                    }, 100);
                  }}
                >
                  Checked Checkboxes ({selectedApplicants.length})
                  {/* Checked Checkboxes ({selectedEmails.length}) */}
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={selectedApplicants.length === 0}
                  onClick={() => {
                    setTimeout(() => {
                      setIsSendScoutEmailDialogOpen(true);
                    }, 100);
                  }}
                >
                  {/* All Records ({scoutingApplicants.length}) */}
                  All Records ({selectedApplicants.length})
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="outline"
              onClick={() => navigate("/client/scout-applicants/history")}
            >
              History
            </Button>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center space-x-10  text-muted-foreground">
        <div className="flex justify-center items-center gap-5 mt-10">
          <div className="flex items-center mt-8 space-x-3">
            <Label>Search Result</Label>
            <div className="border border-gray-200 w-20 rounded">
              <span className="ml-2 ">{applicantsWhoSaved?.totalItems}</span>
              {/* <span className="ml-2 ">{scoutingApplicants.length}</span> */}
            </div>
          </div>
        </div>
        {/* <fieldset className="border border-gray-400 p-2 rounded"> */}
        {/* <legend> Filter Area </legend> */}
        <div className="flex justify-center items-center gap-x-6 mb-1 ">
          {/* add search criteria */}
          {/* saerch keyword */}
          <div className="flex flex-col">
            <p>Search by Keywords</p>
            <div className="flex items-center space-x-3">
              <Input
                placeholder="Type keywords..."
                className="flex w-50"
                value={inputKey}
                onChange={(e) => handleInputChange(e.target.value)}
              />
              <Button onClick={handleBtnSearch_Click}>Search</Button>
            </div>
          </div>
          {/*set results condition*/}
          <div className="flex flex-col">
            <p>Set Results Condition</p>
            <div className="border border-gray-400 p-2 rounded">
              <RadioGroup
                defaultValue="AND"
                className="flex space-x-3"
                onValueChange={(value) => handleFilterCondition(value)}
              >
                <div className="flex items-center space-x-2 ">
                  <RadioGroupItem value="AND" id="rbAND" />
                  <Tooltip>
                    <TooltipTrigger>
                      <Label htmlFor="rbAND">AND</Label>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Find exact keyword.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="OR" id="rbOR" />
                  <Tooltip>
                    <TooltipTrigger>
                      <Label htmlFor="rbOR">OR</Label>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Find multiple keyword</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </RadioGroup>
            </div>
          </div>

          {/**end**/}
        </div>
        {/* </fieldset> */}
      </div>
      {/* <div className="w-full flex items-center justify-between mb-1"> */}
      {/* <Input */}
      {/* // type="text" */}
      {/* // className="max-w-60" */}
      {/* // placeholder="Filter by keywords..." */}
      {/* // onChange={(e) => setFilterByNameValue(e.target.value)} */}
      {/* // /> */}
      {/* <Button disabled={}>Scout</Button> */}
      {/* </div> */}
      {applicantsWhoSaved && (
        <DataTable
          data={applicantsWhoSaved?.items}
          columns={columns}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
          }}
          sorting={undefined}
          pagination={{
            pageSize: applicantsWhoSaved.pageSize,
            pageIndex: applicantsWhoSaved.pageNumber,
            pageCount: applicantsWhoSaved.totalPages,
            hasNextPage: applicantsWhoSaved.hasNextPage,
            hasPreviousPage: applicantsWhoSaved.hasPreviousPage,
          }}
          pageCount={0}
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handlePageIndexChange}
          tableHeight={null}
        ></DataTable>
      )}
      {/* <DownloadSelectionDialog
        isOpen={isDownloadSelectionModalOpen}
        onOpenChange={setIsDownloadSelectionModalOpen}
        onSelectDownloadOption={handleDownloadResume}
        selectedOption={resumeToDownloadOption}
        isDownloading={downloadResumeMutation.isPending}
      /> */}
      {/* <UpdateApplicantStatusDialog
        isOpen={isUpdateStatusDialogOpen}
        onOpenChange={setIsUpdateStatusDialogOpen}
        jobId={jobIdNumber}
        applicantIdToUpdate={selectedApplicantToUpdate}
      /> */}
      {/*ScoutedApplicantDetailPreview => Button Scout*/}
      {/* <SendScoutMessageDialog
        isOpen={isSendScoutEmailDialogOpen}
        onOpenChange={setIsSendScoutEmailDialogOpen}
        applicantId={selectedApplicants}
        applicantCount={selectedApplicants.length}
      /> */}
      {savedJobId && (
        <SendEmail
          isOpen={isSendScoutEmailDialogOpen}
          onOpenChange={setIsSendScoutEmailDialogOpen}
          ApplicantId={selectedApplicants}
          onRemove={() => refetchCreditCount()}
        />
      )}
      {!savedJobApplicant.isLoading && isApplicantDetailsDialogOpen && (
        <ScoutedApplicantPreview
          isOpen={isApplicantDetailsDialogOpen}
          onOpenChange={setIsApplicantDetailsDialogOpen}
          applicantId={applicantIdToView ?? ""}
          applicant={savedJobApplicant.data!}
          responseStatus={
            savedJobApplicant.data?.scoutHistoryResponse?.responseStatus ?? ""
          }
          scoutHistoryResponse={
            applicantsWhoSaved?.items?.find(
              (item) =>
                item.candidateInformation.applicantId === applicantIdToView
            )?.scoutInformation ?? [] // or .scoutHistoryResponse depending on your data
          }
        />
      )}
      {/* <ScoutedApplicantDetailPreview
        isOpen={isApplicantDetailsDialogOpen}
        onOpenChange={setIsApplicantDetailsDialogOpen}
        applicantId={applicantIdToView}
        onSendScoutEmailRequest={handleSendScoutEmailRequest}
      /> */}
    </div>
  );
};
export default SavedByApplicants;
