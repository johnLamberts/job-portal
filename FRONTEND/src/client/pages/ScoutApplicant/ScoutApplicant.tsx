//[Current]
//--Last Date Modif: 2025-09-15
//--Mdif by: Mean
//[Recent]
//--Date: 2025-09-16
//--Name: Jason Labenia
//--Purpose
//Change Log (Version  History):
//--v.0.0 [2025-09-15] - Current changes by Mean
// v.0.1  [2025-09-16] - Updates by Jason

import { Button } from "@/components/ui/button";
import { useEffect, useState, useCallback } from "react";
import DataTable from "@/client/shared/DataTable";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import SendEmail from "./components/SendEmail";
import { Checkbox } from "@/components/ui/checkbox";

import { Input } from "@/components/ui/input";
import { FilePenLine, Filter, Search, ThumbsUp } from "lucide-react";

import ScoutedApplicantPreview from "./components/ScoutedApplicantPreview";
import ScoutAdvancedSearchDialog from "./components/ScoutAdvancedSearchDialog";
import { IScoutApplicant } from "@/models/clientModels/ScoutApplicant/IScoutApplicantResponse";
import { useMutation, QueryClient, useQuery } from "@tanstack/react-query";
import { QueryParams } from "@/models/clientModels/ScoutApplicant/QueryParams";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

//  --upd[s] - Jason L. 2025*09*11
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import InsufficientCreditDialog from "./components/InsufficientCreditDialog";
import { Skeleton } from "@/components/ui/skeleton";

// --upd[e]

type Props = {};

// ScoutingApplicant.ts
export interface ScoutingApplicant {
  id: number;
  location: string;
  bio: string;
  skills: string[];
  experience: Array<{
    jobTitle: string;
    company: string;
    startDate: string;
    endDate: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    startDate: string;
    endDate: string;
  }>;
  languages: Array<{
    language: string;
    fluency: string; // e.g., "Native", "Fluent", "Intermediate", "Basic"
  }>;
  portfolio: Array<{
    projectTitle: string;
    projectLink: string;
  }>;
  profilePictureUrl?: string; // Optional URL for an anonymous profile image
  lastActive: string; // New field for last active date
}

export interface scoutedApplicant {
  id: number;
  candidateDetails: {
    nationality: string;
    gender: string;
    age: string;
    country: string;
    salary: string;
  };
  languages: {
    name: string;
    speakingFluencyLevel: number;
    listeningFluencyLevel: number;
    writingFluencyLevel: number;
    certificate: string; //file name (.pdf, png, jpeg)
  }[];
  englishLanguage: {
    speakingFluencyLevel: number;
    listeningFluencyLevel: number;
    writingFluencyLevel: number;
  };
  workExperience: {
    jobTitle: string;
    description: string;
  }[];
  skills: string[];
  lastActive: string;
}

interface FlowStepProps {
  text: string;
  color: string;
}

const FlowStep = ({ text, color }: FlowStepProps) => {
  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px 30px",
        color: "white",
        fontWeight: "bold",
        textAlign: "center",
        backgroundColor: color,
        marginRight: "5px",
        minWidth: "150px",
        clipPath:
          "polygon(0% 0%, calc(100% - 20px) 0%, 100% 50%, calc(100% - 20px) 100%, 0% 100%, 20px 50%)",
      }}
    >
      {text}
    </div>
  );
};

const ScoutApplicant = (props: Props) => {
  const [isAdvanceSearchOpen, setIsAdvanceSearchOpen] = useState(false);
  const [scoutApplicantCredits, setScoutApplicantCredits] = useState<number>(0);
  const [scoutApplicantConsumedCredits, setScoutApplicantConsumedCredits] =
    useState<number>(0);
  const [scoutApplicantSavedJobs, setscoutApplicantSavedJobs] =
    useState<number>(0); //mean
  const [scoutedApplicants, setscoutedApplicants] = useState<number>(0); //mean
  const [isInsufficientCreditDialogOpen, setIsInsufficientCreditDialogOpen] =
    useState(false);
  const [applicantId, setApplicantId] = useState<string>("");
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [isSendEmailDialogOpen, setIsSendEmailDialogOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<any>({});
  const [isScoutedApplicantPreviewOpen, setIsScoutedApplicantPreviewOpen] =
    useState(false);
  const [scoutingApplicants, setScoutingApplicants] =
    useState<IPaginatedResponse<IScoutApplicant>>();
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]); //appuserId

  const handleSelectAll = (
    isChecked: boolean,
    rows: { original: { appUserId: string } }[]
  ) => {
    if (isChecked) {
      const allappUserId = rows.map((row) => row.original.appUserId);
      setSelectedEmails(allappUserId); // appuserid to ahh
    } else {
      setSelectedEmails([]); // Deselect all
    }
  };
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: 1,
    pageSize: 10,
    sortBy: "",
    sortOrder: "desc",
    searchTerm: "CreateDate",
    advanceSearch: activeFilters,
  });
  //upd-[Jason L. 20250916] -------For Filter Funcitonality ----------
  type Filters = {
    nationality: string;
    gender: string;
    country: string;
    languages: string[];
    JobExperience: string;
    FilterCondition: string;
  };

  const [inputKey, setInputKey] = useState<string>("");
  const [keysanitizedInput, setKeysanitizedInput] = useState<string>("");

  const [filters, setFilters] = useState<Filters>({
    nationality: "",
    gender: "",
    country: "",
    languages: [],
    JobExperience: "",
    FilterCondition: "OR",
  });
  const [getAQouteFormDialog, setGetAQouteFormDialog] = useState(false);
  //Utility:
  // keep only letters, numbers, and space
  const sanitizeInput = (value: string): string => {
    let clean = value.replace(/<[^>]*>?/gm, ""); // strip tags
    clean = clean.replace(/[^a-zA-Z0-9 ]/g, ""); // allow only safe chars
    return clean.trim();
  };
  //check if input has characters
  const hasInput = (value: string): boolean => {
    return value.trim().length > 0;
  };

  // Handle input: store full value + keywords array
  const handleInputChange = (rawValue: string) => {
    setInputKey(rawValue);
    const sanitized = sanitizeInput(rawValue);
    setKeysanitizedInput(sanitized);

    setFilters((prev) => ({
      ...prev,
      nationality: sanitized,
      gender: sanitized,
      country: sanitized,
      Languages: [sanitized],
      JobExperience: sanitized,
    }));
  };

  // Handle input: Single value only
  const handleFilterCondition = (value: string) => {
    let val = "";

    if (value === "AND") {
      val = "OR";
    } else {
      val = "OR";
    }
    console.log("Filter COndition is: ");
    setFilters((prev) => ({
      ...prev,
      FilterCondition: val,
    }));
  };

  const handleSearch = () => {
    const validInputRegex = /^[A-Za-z0-9 ]*$/;
    const sanitizedKey = validInputRegex.test(inputKey);

    // ✅ validation here instead of inside handleSearch
    if (!hasInput(inputKey)) {
      toast.error("Please enter some text before searching.");
      return;
    } else {
      if (!sanitizedKey) {
        toast.error("Please enter valid inputs. Letters and numbers only.");
        return;
      }
    }

    //Use radio button value to control keyword splitting
    let keywords: string = "";
    let keywords_array: string[] = [];

    if (filters.FilterCondition === "AND") {
      // treat whole input as one keyword
      keywords = keysanitizedInput;
      keywords_array = [keysanitizedInput];
      console.log("AND - ", keywords);
    } else if (filters.FilterCondition === "OR") {
      // split into multiple words
      keywords_array = keysanitizedInput.split(/\s+/).filter(Boolean);
      keywords = keywords_array.join(","); // join with commas
      console.log("OR - ", keywords);
    }

    const newFilters: Filters = {
      nationality: keywords,
      gender: keywords,
      country: keywords,
      languages: keywords_array,
      JobExperience: keywords,
      FilterCondition: filters.FilterCondition,
    };

    setFilters(newFilters);
    // onApplyFilters(filters);
    // onOpenChange(false);
    // setActiveFilters(filters);
    // fetchApplicants(filters);

    // ✅ trigger fetch logic when filters change
    handleApplyFilters(filters);
  };

  useEffect(() => {
    if (!filters || Object.keys(filters).length === 0) return;
    console.log("Final Filters:", filters);
  }, [filters]); // 👈 this runs every time filters update

  //upd-[Jason L. 20250916] -------For Filter FunctIonality ----------

  interface HandleSelectRowProps {
    isChecked: boolean;
    appUserId: string;
  }

  const handleSelectRow = ({ isChecked, appUserId }: HandleSelectRowProps) => {
    setSelectedEmails((prev) =>
      isChecked ? [...prev, appUserId] : prev.filter((e) => e !== appUserId)
    );
  };
  const handleDialog = (stat: boolean) => {
    setGetAQouteFormDialog(stat);
  };

  // Define columns for scouting applicants table
  const scoutingApplicantColumns: ColumnDef<IScoutApplicant, unknown>[] = [
    {
      accessorKey: "select",
      header: ({ table }) => {
        // Calculate 'isAllSelected' inside the function where 'table' is accessible
        const isAllSelected =
          table.getRowModel().rows.length > 0 &&
          table
            .getRowModel()
            .rows.every((row) =>
              selectedEmails.includes(row.original.appUserId)
            );

        return (
          <div className="mr-3">
            <Checkbox
              id="selectAll"
              checked={isAllSelected} // Use calculated 'isAllSelected'
              onCheckedChange={(isChecked) =>
                handleSelectAll(!!isChecked, table.getRowModel().rows)
              }
            />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          <Checkbox
            checked={selectedEmails.includes(row.original.appUserId)}
            onCheckedChange={(isChecked) =>
              handleSelectRow({
                isChecked: !!isChecked,
                appUserId: row.original.appUserId,
              })
            }
          />
        </div>
      ),
    },
    {
      accessorKey: "candidateDetails",
      header: () => (
        <div className="w-[150px] font-bold text-center ml-5">
          Candidate Details
        </div>
      ),
      cell: ({ row }) => {
        const candidate = row.original;
        return (
          // --upd[s] - Jason L. 2025*09*11
          <div className="grid grid-cols-2 gap-x-2 text-left text-secondary-foreground">
            <span className="text-muted-foreground font-normal text-sm">
              Nationality:
            </span>
            <span className="text-muted-foreground  text-sm ">
              {candidate.nationality}
            </span>

            <span className="text-muted-foreground font-normal text-sm">
              Gender:
            </span>
            <span className="text-muted-foreground  text-sm ">
              {candidate.gender}
            </span>
          </div>
          // --upd[e]
        );
      },
    },
    {
      accessorKey: "country",
      header: () => <div className="text-left font-bold">Country</div>,
      cell: ({ row }) => (
        <p className="text-muted-foreground  text-sm ">
          {row.original.country}
        </p>
      ),
    },
    {
      accessorKey: "languages",
      header: () => <div className="text-left font-bold ml-10">Languages</div>,
      cell: ({ row }) => {
        const languages = row.original.applicantLanguages || [];
        return (
          <div className="text-muted-foreground text-left text-sm ml-10 ">
            {languages.map((lang) => lang.languageName).join(", ")}
          </div>
        );
      },
    },
    {
      accessorKey: "workExperience",
      header: () => <div className="text-left font-bold">Work Experience</div>,
      cell: ({ row }) => {
        const experiences = row.original.applicantExperiences || [];
        return (
          <div className="text-muted-foreground text-left text-sm ">
            {experiences.map((exp) => exp.position).join(", ")}
          </div>
        );
      },
    },
    {
      accessorKey: "skills",
      header: () => <div className="text-center font-bold">Skills</div>,
      cell: ({ row }) => {
        const skills = row.original.applicantSkills || [];

        return (
          <div className="grid grid-cols gap-3  text-secondary-foreground w-">
            <div className="text-muted-foreground text-sm text-center ml-10">
              {skills.map((skill, index) => (
                <Badge variant="outline" key={index} className="text-xs">
                  {skill.mainSkillCategoryName?.toLocaleLowerCase() == "others"
                    ? skill.other
                    : skill.mainSkillCategoryName}
                </Badge>
              ))}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "lastActive",
      header: () => <div className="text-center font-bold">Last Active</div>,
      cell: ({ row }) => (
        <span className="text-muted-foreground  text-sm ">
          {/* {row.original.lastActive} */}
        </span>
      ),
    },
    {
      accessorKey: "actions",
      header: () => <div className="text-center mx-6">Actions</div>,
      cell: ({ row }) => (
        <div className="flex flex-col items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              handleApplicantId(row.original.appUserId); // Replace "some-id" with the actual ID
              setIsScoutedApplicantPreviewOpen(true);
            }}
          >
            View
          </Button>
          {/* <Button size="sm" onClick={() => setIsSendEmailDialogOpen(true)}>
            Scout
          </Button> */}
        </div>
      ),
    },
  ];

  const {
    data: creditCount,
    isLoading,
    refetch: refetchCreditCount,
  } = useQuery({
    queryFn: async () => {
      const response = await _scoutApplicantService.getScoutApplicantCredits();

      return response;
    },
    queryKey: ["scoutApplicantCredits"],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  //added by mean
  const { data: savedJobsCount, refetch: refetchsavedJobs } = useQuery({
    queryFn: async () => {
      const response =
        await _scoutApplicantService.getScoutApplicantSavedJobs();

      return response.savedJobsCount;
    },
    queryKey: ["scoutApplicantSavedJobs"],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  //added by mean
  const { data: scountedTalentCount, refetch: refetchscoutedTalent } = useQuery(
    {
      queryFn: async () => {
        const response = await _scoutApplicantService.getScoutedApplicants();

        return response.scountedTalentCount;
      },
      queryKey: ["scoutedApplicants"],
      refetchOnWindowFocus: false,
      enabled: true,
    }
  );
  const applicant = useQuery({
    queryFn: () =>
      _scoutApplicantService.getScoutedApplicantById({
        applicantId: applicantId,
        isSavedByApplicant: false,
        isScouted: false,
      }),
    queryKey: ["savedJobApplicant", applicantId],
    refetchOnWindowFocus: false,
    enabled: false,
  });

  useEffect(() => {
    if (isScoutedApplicantPreviewOpen && applicantId) {
      applicant.refetch();
    }
  }, [isScoutedApplicantPreviewOpen, applicantId]);

  useEffect(() => {
    if (isAdvanceSearchOpen) {
      setScoutingApplicants(undefined); // Clear the table when dialog opens
    }
    if (creditCount) {
      setScoutApplicantCredits(creditCount.creditsCount);
      setScoutApplicantConsumedCredits(creditCount.consumedCredits);
    }
    if (savedJobsCount) {
      setscoutApplicantSavedJobs(savedJobsCount.result);
    }
    if (scountedTalentCount) {
      setscoutedApplicants(scountedTalentCount.result);
    }
  }, [isAdvanceSearchOpen, creditCount, savedJobsCount, scountedTalentCount]);

  const queryClient = new QueryClient();

  // Fetch applicants with filters

  const filterMutation = useMutation({
    mutationFn: _scoutApplicantService.getApplicants,
    onMutate: () => {
      setOnLoad(true);
    },
    onSuccess: (data) => {
      console.log("Filtered Data:", data);
      setScoutingApplicants(data);
      setQueryParams((prev) => ({
        ...prev,
        page: data.pageNumber,
        pageSize: data.pageSize,
      }));

      console.log(data.pageNumber, data.pageSize);
    },
    onError: (error) => {
      console.error("Error fetching data:", error.message);
      //setScoutingApplicants([]);
    },
    onSettled: () => {
      setOnLoad(false);
    },
  });

  const fetchApplicants = useCallback(
    (filters = activeFilters) => {
      const obj: QueryParams = {
        page: queryParams.page,
        pageSize: queryParams.pageSize,
        sortBy: queryParams.sortBy,
        sortOrder: queryParams.sortOrder,
        searchTerm: queryParams.searchTerm,
        advanceSearch: filters,
      };

      console.log("Query Params: ", obj);

      filterMutation.mutate(obj);
    },
    [queryParams, activeFilters]
  );

  // Handle filter application from UI
  const handleApplyFilters = (filters: any) => {
    setActiveFilters(filters);
    fetchApplicants(filters);
    console.log("List of Filters:", filters);
  };

  const handleApplicantId = (id: string) => {
    setApplicantId(id);
  };
  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
    filterMutation.mutate({ ...queryParams, pageSize: updatedPageSize });
  };
  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, page: updatedPageIndex });
    filterMutation.mutate({ ...queryParams, page: updatedPageIndex });
  };
  const navigate = useNavigate();

  // --upd[s]
  const [applicantCount, setApplicantCount] = useState(0);
  const [advanceSearchFilterCnt, setAdvanceSearchFilterCnt] =
    useState<number>(0);

  const handleScoutAdvanceSearchFilterCnt = (count: number) => {
    setAdvanceSearchFilterCnt(count);
    console.log("The total filtered filter are ", advanceSearchFilterCnt);
  };
  return (
    <div className="grid grid-cols-1 bg-background">
      <div className=" p-5 border border-muted rounded">
        {/* Render this if fetching company list is loading */}

        <h1 className="text-2xl font-semibold mb-3">
          Welcome to Bilingual Talent Scouting
        </h1>
        <div className="flex flex-col gap-4 justify-center items-center">
          <div className="grid grid-cols-3 gap-8 mb-4 justify-center items-stretch w-2/3">
            <Card
              className="hover:border-primary cursor-pointer flex flex-col justify-between h-full"
              onClick={() => navigate("/client/buy-credits")}
            >
              <CardHeader>
                <div className="flex justify-between items-center">
                  {isLoading ? (
                    <CardTitle>
                      {" "}
                      <Skeleton className="h-6 w-24 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </CardTitle>
                  ) : (
                    <CardTitle>My Credits</CardTitle>
                  )}
                  {isLoading ? (
                    <Skeleton className=" h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                  ) : (
                    <>
                      {" "}
                      <Search size={30} className="text-muted-foreground" />
                    </>
                  )}
                </div>
                <div className="flex flex-row justify-between">
                  <div className="flex flex-col items-center">
                    {isLoading ? (
                      <>
                        {" "}
                        <h3>
                          {" "}
                          <Skeleton className="h-6 w-12 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                        </h3>
                        <span className="font-bold text-3xl mt-2">
                          <Skeleton className="mx-auto h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                        </span>
                      </>
                    ) : (
                      <>
                        {" "}
                        <h3>Sent:</h3>
                        <span className="font-bold text-3xl">
                          {scoutApplicantConsumedCredits}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex flex-col items-center">
                    {isLoading ? (
                      <>
                        {" "}
                        <h3>
                          {" "}
                          <Skeleton className="h-6 w-24 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                        </h3>
                        <span className="font-bold text-3xl mt-2">
                          <Skeleton className="mx-auto h-8 w-8 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                        </span>
                      </>
                    ) : (
                      <>
                        {" "}
                        <h3>Remaining:</h3>
                        <span className="font-bold text-3xl">
                          {scoutApplicantCredits}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card
              className="hover:border-primary cursor-pointer flex flex-col justify-between h-full"
              onClick={() => navigate("/client/posted-jobs")}
            >
              <CardHeader>
                <div className="flex justify-between items-center mb-2">
                  {isLoading ? (
                    <>
                      {" "}
                      <Skeleton className="h-6 w-32 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </>
                  ) : (
                    <>
                      {" "}
                      <CardTitle>Job Ad Likes</CardTitle>
                    </>
                  )}
                  {isLoading ? (
                    <>
                      {" "}
                      <Skeleton className=" h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </>
                  ) : (
                    <>
                      {" "}
                      <ThumbsUp size={40} className="text-muted-foreground" />
                    </>
                  )}
                </div>
                <div className="flex justify-center">
                  {isLoading ? (
                    <>
                      {" "}
                      <Skeleton className="mx-auto h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </>
                  ) : (
                    <h1 className="font-bold text-4xl">
                      {scoutApplicantSavedJobs}
                    </h1>
                  )}
                </div>
              </CardHeader>
            </Card>

            <Card
              className="hover:border-primary cursor-pointer flex flex-col justify-between h-full"
              onClick={() => navigate("/client/scout-applicants/history")}
            >
              <CardHeader>
                <div className="flex justify-between items-center mb-2">
                  <CardTitle>
                    {isLoading ? (
                      <>
                        {" "}
                        <Skeleton className="h-12 w-32 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                      </>
                    ) : (
                      <>
                        {" "}
                        Scouted Talent <br />
                        <span>History</span>
                      </>
                    )}
                  </CardTitle>
                  {isLoading ? (
                    <>
                      {" "}
                      <Skeleton className=" h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </>
                  ) : (
                    <>
                      {" "}
                      <FilePenLine
                        size={40}
                        className="text-muted-foreground"
                      />
                    </>
                  )}
                </div>
                <div className="flex justify-center items-center">
                  {isLoading ? (
                    <>
                      {" "}
                      <Skeleton className="mx-auto h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />
                    </>
                  ) : (
                    <>
                      {" "}
                      <h1 className="font-bold text-4xl">
                        {scoutedApplicants}
                      </h1>
                    </>
                  )}
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>

        <hr />

        <div
          style={{
            margin: "auto",
            padding: "20px",
            minWidth: "700px",
          }}
        >
          <h2 className="text-xl font-semibold text-center">
            How Talent Scouting Works
          </h2>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "20px",
            }}
          >
            <FlowStep text="Search Bilingual Applicant" color="#8FD163" />
            <FlowStep text="Send an Email" color="#46A049" />
            <FlowStep text="Wait for the Response" color="#2E6B3A" />
            <FlowStep text="Interview the Candidate" color="#1B4F2A" />
            <FlowStep text="Hire the Best Talent" color="#0E381E" />
          </div>
        </div>
        {/*  */}
        <div className="flex justify-between items-center  mt-20">
          <div className="mt-1 ml-2">
            <h2 className="text-xl font-semibold ">Scout for Applicants</h2>
            <p className="text-muted-foreground text-sm ">
              You have{" "}
              <span className="font-bold">{scoutApplicantCredits}</span> Scout
              Credits remaining
            </p>
          </div>
        </div>
        {/* Section: Search & Filters */}
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-5 mt-1 gap-x-10">
            <div className="flex items-center space-x-2 mt-6">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    disabled={
                      selectedEmails.length === 0 &&
                      scoutingApplicants?.items.length === 0
                    }
                    className="flex items-center gap-1"
                  >
                    Scout
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    disabled={selectedEmails.length === 0}
                    onClick={() => {
                      // Open send email modal for selected rows
                      setApplicantCount(selectedEmails.length);
                      setTimeout(() => {
                        setIsSendEmailDialogOpen(true);
                      }, 100);
                    }}
                  >
                    Checked Checkboxes ({selectedEmails.length})
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!scoutingApplicants?.items?.length}
                    onClick={() => {
                      // Open send email modal for ALL rows
                      const allAppUserIds = scoutingApplicants?.items.map(
                        (row) => row.appUserId
                      );
                      //setSelectedEmails(allAppUserIds);
                      setApplicantCount(scoutingApplicants?.items.length || 0);
                      setTimeout(() => {
                        setIsSendEmailDialogOpen(true);
                      }, 100);
                    }}
                  >
                    All Records ({scoutingApplicants?.items.length ?? 0})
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
          <div>
            <div className="flex justify-between items-center space-x-10  text-muted-foreground">
              <div className="flex justify-center items-center gap-5">
                <div className="flex items-center mt-8 space-x-3">
                  <Label>Search Result</Label>
                  <div className="border border-gray-200 w-20 rounded">
                    <span className="ml-2 ">
                      {scoutingApplicants?.items.length ?? 0}
                    </span>
                  </div>
                </div>
                <div className=" flex items-center mt-8 space-x-3">
                  <Label>Filter Conditions</Label>
                  <div className="border border-gray-200 w-20 rounded">
                    <span className="ml-2 ">{advanceSearchFilterCnt}</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center items-center gap-x-6 mb-1 ">
                {/* add search criteria */}
                <div className="flex flex-col">
                  <span> Add Search Criteria</span>
                  <Button
                    variant="outline"
                    className=""
                    onClick={() => {
                      if (scoutApplicantCredits == 0) {
                        setIsInsufficientCreditDialogOpen(true);
                      } else {
                        setIsAdvanceSearchOpen(true);
                      }
                    }}
                  >
                    Advance Search <Filter />
                  </Button>
                </div>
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
                    {/* <Button>Search</Button> */}
                    <Button onClick={handleSearch}>Search</Button>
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
            </div>
            <div></div>

            <DataTable
              data={scoutingApplicants?.items || []}
              columns={scoutingApplicantColumns}
              isLoading={isOnLoad}
              onSortingChange={function (sorting: any): void {
                throw new Error("Function not implemented.");
              }}
              sorting={undefined}
              pagination={{
                pageSize: queryParams.pageSize,
                pageIndex: scoutingApplicants?.pageNumber || 1,
                pageCount: scoutingApplicants?.totalPages || 1,
                hasNextPage: scoutingApplicants?.hasNextPage || false,
                hasPreviousPage: scoutingApplicants?.hasPreviousPage || false,
              }}
              pageCount={Math.ceil(
                (scoutingApplicants?.items.length || 0) / queryParams.pageSize
              )}
              onPageSizeChange={handlePageSizeChange}
              onPageIndexChange={handlePageIndexChange}
              tableHeight={null}
            />
          </div>
        </div>
      </div>
      <ScoutAdvancedSearchDialog
        isOpen={isAdvanceSearchOpen}
        onOpenChange={setIsAdvanceSearchOpen}
        onApplyFilters={handleApplyFilters} // Pass filter function as a prop
        filterCount={handleScoutAdvanceSearchFilterCnt}
      />
      {isInsufficientCreditDialogOpen && (
        <InsufficientCreditDialog
          isOpen={isInsufficientCreditDialogOpen}
          onOpenChange={(open) => {
            setIsInsufficientCreditDialogOpen(open);
          }}
          getAQouteFormDialog={(open) => {
            setGetAQouteFormDialog(open);
          }}
        />
      )}

      <SendEmail
        isOpen={isSendEmailDialogOpen}
        onOpenChange={setIsSendEmailDialogOpen}
        ApplicantId={selectedEmails}
        onRemove={() => {
          let shouldRefetch = false;

          // Close preview if open
          if (isScoutedApplicantPreviewOpen) {
            setIsScoutedApplicantPreviewOpen(false);
            shouldRefetch = true;
          }

          // Check if SendEmail was open
          if (isSendEmailDialogOpen) {
            setIsSendEmailDialogOpen(false);
            shouldRefetch = true;
          }

          // Only refetch if something was actually closed
          if (shouldRefetch) {
            refetchCreditCount();
            refetchsavedJobs();
            refetchscoutedTalent();
            fetchApplicants();
          }
        }}
        applicantCount={applicantCount}
      />
      {!applicant.isLoading && isScoutedApplicantPreviewOpen && (
        <ScoutedApplicantPreview
          isOpen={isScoutedApplicantPreviewOpen}
          onOpenChange={setIsScoutedApplicantPreviewOpen}
          applicantId={applicantId}
          applicant={applicant.data!}
          onRemove={() => {
            refetchCreditCount();
            refetchsavedJobs();
            refetchscoutedTalent();
            fetchApplicants();
          }}
        />
      )}
    </div>
  );
};

export default ScoutApplicant;
