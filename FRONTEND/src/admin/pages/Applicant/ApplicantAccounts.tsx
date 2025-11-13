import { Button } from "@/components/ui/button";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

import ApplicantDetailsDialog from "./components/ApplicantDetailsDialog";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import {
  generateApplicantExcel,
  getAllApplicants,
  getAllVerifiedApplicants,
  getAllVerifiedApplicantsEmail,
} from "@/services/admin/applicant/applicant-service";
import { IApplicant } from "@/models/adminModels/IApplicant";
import { Checkbox } from "@/components/ui/checkbox";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { toast } from "sonner";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { useFilter } from "@/admin/hooks/useFilter";
import { QueryParams } from "@/models/adminModels/queryparams";
import {
  ArrowUpDown,
  ChevronDown,
  Download,
  Eye,
  Filter,
  Mail,
  MessageCircleMore,
} from "lucide-react";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Label } from "@/components/ui/label";
import { AdvanceSearchFormValues } from "./components/AdvanceSearchSheet";
import CreateEmailApplicantDialog from "./components/CreateEmailApplicantDialog";
import ApplicantAdvancedSearchDialog from "./components/ApplicantAdvancedSearchDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useApplicantCount } from "./hooks/useApplicantCount";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
const ApplicantAccountsVerified = () => {
  const [isCreateEmailDialogOpen, setCreateEmailDialogOpen] =
    useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [filterValue, setFilterValue] = useState<string>("");
  // const [checkedRows, setCheckedRows] = useState<string[]>([]);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(
    null
  );
  const [checkedRows, setCheckedRows] = useState(new Map());
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("CreateDate");
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuReportOpen, setMenuReportOpen] = useState(false);
  const [fetchAll, setFetchAll] = useState<boolean>(false);
  const [includedIds, setIncludedIds] = useState<Set<string>>(new Set()); // individual selections
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set()); // deselections if selectAll
  const [menuType, setMenuType] = useState<"selected" | "all">("selected");
  const applicantCount = useApplicantCount("verified");

  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    applicantAdvanceSearch: {
      firstName: "",
      lastName: "",
      middleName: "",
      foreignName: "",
      dateOfBirth: "",
      address: "",
      city: "",
      phoneNumber: "",
      email: "",
      country: "",
      industry: "",
      license: undefined,
      skill: undefined,
      profCertificate: undefined,
      prefJob: undefined,
      gender: "",
      nationality: "",
      ageFrom: undefined,
      ageTo: undefined,
      MaritalStatus: "",
      currentLocation: "",
      lastLogin: "",
      languages: [],
      mainCategory: "",
      certificate: "",
      degree: "",
      course: "",
      jobExperience: "",
      employmentType: "",
      prefLocation: "",
      currentCurrency: "",
      currentSalaryType: "",
      currentSalaryFrom: undefined,
      currentSalaryTo: undefined,
      expectedCurrency: "",
      expectedSalaryType: "",
      expectedSalaryFrom: undefined,
      expectedSalaryTo: undefined,
    },
  });
  // const [checkedRows, setCheckedRows] = useState(new Map());
  const {
    data: data,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["applicantData", queryParams],
    queryFn: () => getAllVerifiedApplicants(queryParams),
  });

  const { data: allApplicantsEmail } = useQuery({
    queryKey: ["applicantEmailData", queryParams],
    queryFn: () => getAllVerifiedApplicantsEmail(),
  });

  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));

    setTrigger(true); // ✅ Add this line to trigger the query
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  useEffect(() => {
    setOnLoad(true);
  }, []);
  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1, // convert 0-indexed page to 1-indexed for the API
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);
  const allApplicantsQuery = useQuery({
    queryKey: ["allApplicants"],
    queryFn: getAllApplicants,
    enabled: fetchAll,
  });
  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Generating report...", { id: "generate-report" });
    },
    mutationFn: (ids: string[] | undefined) =>
      generateApplicantExcel(ids ?? [], "Verified"),
    onSuccess: (response: any) => {
      const contentDisposition = response.headers["content-disposition"] || "";
      let filename = "applicants.xlsx";

      if (contentDisposition && contentDisposition.includes("filename=")) {
        const match = contentDisposition.match(
          /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
        );
        if (match && match[1]) {
          filename = match[1].replace(/['"]/g, "");
        }
      }

      // No need to await or call .arrayBuffer()
      const data = response.data;

      const blob = new Blob([data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.dismiss("generate-report");
    },

    onError: (error: any) => {
      toast.dismiss("generate-report");
      toast.error("Error generation report");
      console.error("Error generating Excel file:", error);
    },
  });
  const handleGenerateReport = (type: "selected" | "all") => {
    if (type === "selected") {
      if (checkedRows.size === 0) {
        toast.error("Please select atleast 1 applicant");
        return;
      } else {
        mutation.mutate(
          Array.from(checkedRows.values()).map((row) => row.appUserId)
        );
      }
      setMenuReportOpen(false);
    }
    if (type === "all") {
      getAllApplicants().then((res) => {
        if (!res?.data || res.data.length === 0) {
          toast.error("No applicants available to generate report");
          return;
        }
        const allIds = res.data.map((row) => row.appUserId);
        mutation.mutate(allIds);
      });
    }

    setMenuReportOpen(false);
  };
  const handleEmailDialog = (type: "selected" | "all") => {
    if (type === "selected") {
      setMenuType(type);
      setCreateEmailDialogOpen(true);
    }

    if (type === "all") {
      console.log(allApplicantsEmail, "Email Dialog");
      setMenuType(type);
      setFetchAll(true);
      setCreateEmailDialogOpen(true);
    }
    setMenuOpen(false);
    // setIsCreateEmailDialogOpen(true);
  };
  const handleCheckSingle = (value, row) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        updatedCheckedRows.set(row.original.appUserId, {
          lastName: row.original.lastName,
          email: row.original.userName,
          appUserId: row.original.appUserId,
        });
      } else {
        updatedCheckedRows.delete(row.original.appUserId);
      }

      return updatedCheckedRows;
    });
  };

  const columns: ColumnDef<IApplicant>[] = [
    {
      id: "appUserId",
      cell: ({ row }) => (
        <Checkbox
          checked={checkedRows.has(row.original.appUserId)}
          onCheckedChange={(value) => handleCheckSingle(Boolean(value), row)}
        />
      ),
    },
    {
      accessorKey: "applicantId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("applicantId");
            setSortOrder(newSortOrder);
          }}
        >
          Applicant ID
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "firstName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("firstName");
            setSortOrder(newSortOrder);
          }}
        >
          First Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "lastName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("lastName");
            setSortOrder(newSortOrder);
          }}
        >
          Last Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },

    {
      accessorKey: "languages",
      header: ({ column }) => (
        <Label className="text-nowrap font-bold">Languages</Label>
      ),

      cell: ({ row }) =>
        row.original.applicantLanguages
          .map((lang) => lang.languageName)
          .join(", "),
    },
    {
      accessorKey: "applicantPhoneNumbers.phoneNumber",
      header: ({ column }) => (
        <Label className="text-nowrap font-bold">PhoneNumber</Label>
      ),

      cell: ({ row }) =>
        row.original.applicantPhoneNumbers
          .map((phone) => phone.phoneNumber)
          .join(", "),
    },
    {
      accessorKey: "userName",
      header: ({ column }) => (
        <Label className="text-nowrap font-bold">Email</Label>
      ),
    },
    {
      accessorKey: "createDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createDate");
            setSortOrder(newSortOrder);
          }}
        >
          Date Registered
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),

      cell: ({ row }) => {
        return <div>{format(row.original.createDate, "MMM-dd-yyyy")}</div>;
      },
    },
    {
      id: "actions",
      header: () => <div className=" items-center  justify-center">Action</div>,
      cell: ({ row }) => {
        const applicantRow = row.original.appUserId;

        return (
          <div className="text-nowrap flex justify-start space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <a href={`/admin/chat?a=${applicantRow}`}>
                    <Button
                      size={"sm"}
                      className=" bg-sky-400 hover:bg-sky-500 text-white"
                    >
                      <MessageCircleMore />
                    </Button>
                  </a>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Chat</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedApplicantId(applicantRow);
                      setDialogOpen(true);
                    }}
                  >
                    <Eye />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Applicant</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];
  const handleAdvanceSearch = (query: AdvanceSearchFormValues) => {
    console.log("query", query);
    const queryparams: QueryParams = {
      page: page + 1,
      pageSize: pageSize,
      sortBy: sortBy,
      sortOrder: sortOrder,
      searchTerm: searchTerm,
      applicantAdvanceSearch: {
        firstName: query.firstName || "",
        lastName: query.lastName || "",
        middleName: query.middleName || "",
        foreignName: query.foreignName || "",
        dateOfBirth: query.dateOfBirth || "",
        address: query.address || "",
        city: query.city || "",
        phoneNumber: query.phoneNumber || "",
        email: query.email || "",
        country: query.country || "",
        industry: query.industry || "",
        license: query.license || undefined,
        skill: query.skill || [],
        profCertificate: query.profCertificate || undefined,
        prefJob: query.prefJob || undefined,
        gender: query.gender || "",
        nationality: query.nationality || "",
        ageFrom: query.AgeFrom || undefined,
        ageTo: query.AgeTo || undefined,
        maritalStatus: query.MaritalStatus || "",
        currentLocation: query.CurrentLocation || "",
        lastLogin: query.LastLogin || "",
        languages: query.languages || [],
        mainCategory: query.MainCategory || "",
        certificate: query.Certificate || "",
        major: query.Major || "",
        course: query.Course || "",
        jobExperience: query.jobExperience || "",
        employmentType: query.EmploymentType || "",
        prefLocation: query.PrefLocation || "",
        currentCurrency: query.CurrentCurrency || "",
        currentSalaryType: query.CurrentSalaryType || "",
        currentSalaryFrom: query.CurrentSalaryFrom || undefined,
        currentSalaryTo: query.CurrentSalaryTo || undefined,
        expectedCurrency: query.ExpectedCurrency || "",
        expectedSalaryType: query.ExpectedSalaryType || "",
        expectedSalaryFrom: query.ExpectedSalaryFrom || undefined,
        expectedSalaryTo: query.ExpectedSalaryTo || undefined,
      },
    };

    setFilterValue("");
    handleFilter("");
    setQueryParams(queryparams);
    setTrigger(true);
  };

  const handleClearFilters = () => {
    const clearedParams: QueryParams = {
      page: 1,
      pageSize: pageSize,
      sortBy: sortBy,
      sortOrder: sortOrder,
      searchTerm: "",
      applicantAdvanceSearch: {
        firstName: "",
        lastName: "",
        middleName: "",
        foreignName: "",
        dateOfBirth: "",
        address: "",
        city: "",
        phoneNumber: "",
        email: "",
        country: "",
        industry: "",
        license: undefined,
        skill: undefined,
        profCertificate: undefined,
        prefJob: undefined,
        gender: "",
        nationality: "",
        ageFrom: undefined,
        ageTo: undefined,
        MaritalStatus: "",
        currentLocation: "",
        lastLogin: "",
        languages: [],
        mainCategory: "",
        certificate: "",
        degree: "",
        course: "",
        jobExperience: "",
        employmentType: "",
        prefLocation: "",
        currentCurrency: "",
        currentSalaryType: "",
        currentSalaryFrom: undefined,
        currentSalaryTo: undefined,
        expectedCurrency: "",
        expectedSalaryType: "",
        expectedSalaryFrom: undefined,
        expectedSalaryTo: undefined,
      },
    };

    setFilterValue("");
    handleFilter("");
    setQueryParams(clearedParams);
    setTrigger(true);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-4 p-1">
        <h2 className="text-xl font-semibold">
          <span className="bg-green-100 text-blue-800 px-2 py-1 rounded-md">
            {applicantCount.data?.verified || 0}
          </span>{" "}
          Registered Applicants
        </h2>
      </div>
      <div className="flex justify-between items-end mb-4">
        <div className="space-x-2 flex sm:mr-2">
          <DropdownMenu open={menuReportOpen} onOpenChange={setMenuReportOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download />
                <span className="generate-report"> Generate Report</span>{" "}
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onSelect={() => handleGenerateReport("selected")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Generate report on selected applicants (
                  {checkedRows.size ?? 0})
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleGenerateReport("all")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Generate report on all applicants ({data?.totalItems ?? 0})
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="default">
                <Mail />
                <span className="send-email">Send Email</span> <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onSelect={() => handleEmailDialog("selected")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Send email to selected applicants ({checkedRows.size ?? 0})
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleEmailDialog("all")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Send email to all applicants ({data?.totalItems ?? 0})
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="default" onClick={() => setIsOpen(true)}>
            Advance Search <Filter />
          </Button>

          <Input
            placeholder="Filter keywords..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter(filterValue);
              }
            }}
          />
          <Button
            onClick={(e) => {
              e.preventDefault();
              handleFilter(filterValue);
            }}
          >
            <MagnifyingGlassIcon />
          </Button>
        </div>
      </div>
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={data?.items || []}
            columns={columns}
            isLoading={isLoading}
            sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
            pageCount={data?.totalPages || 0}
            onSortingChange={(newSorting) => {
              if (newSorting.length) {
                setSortBy(newSorting[0].id);
                setSortOrder(newSorting[0].desc ? "desc" : "asc");
              }
            }}
            pagination={{
              pageSize: pageSize, // use internal state
              pageIndex: page, // use internal state (0-indexed)
              pageCount: data?.totalPages || 1,
              hasNextPage: data?.hasNextPage || false,
              hasPreviousPage: data?.hasPreviousPage || false,
            }}
            onPageSizeChange={handlePageSizeChange}
            onPageIndexChange={handlePageChange}
            tableHeight={null}
          />
        </div>
      </div>
      <ApplicantDetailsDialog
        isOpen={isDialogOpen}
        onClose={setDialogOpen}
        applicantId={selectedApplicantId}
      />
      <CreateEmailApplicantDialog
        open={isCreateEmailDialogOpen}
        isOpen={setCreateEmailDialogOpen}
        applicantDetails={
          // if "all users" was clicked, send all current data
          menuType === "all"
            ? allApplicantsEmail || []
            : Array.from(checkedRows.values())
        }
        isUnverified={false}
      />
      <ApplicantAdvancedSearchDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onApplyFilters={handleAdvanceSearch}
        onClearFilters={handleClearFilters} // ✅ new prop
      />
    </>
  );
};

export default ApplicantAccountsVerified;
