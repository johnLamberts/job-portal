import { Button } from "@/components/ui/button";
import {
  AdvanceSearchFormValues,
  AdvanceSearchSheet,
} from "./components/AdvanceSearchSheet";
import {
  ArrowUpDown,
  ChevronDown,
  Download,
  Eye,
  Filter,
  Mail,
  MessageCircleMore,
  MonitorPause,
  MonitorX,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { HiringCompaniesModel } from "@/models/adminModels/hiringcompanies";
import { useEffect, useState } from "react";
import {
  generateExcel,
  getAllHiringCompanies,
  getAllHiringCompaniesClients,
  getAllHiringCompaniesEmail,
  getCount,
} from "@/services/admin/hiringcompanies/hirincompanies-service";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import HiringComapnyDetailsDialog from "./components/HiringCompanyDetailsDialog";
import { QueryParams } from "@/models/adminModels/queryparams";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Checkbox } from "@/components/ui/checkbox";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { Label } from "@/components/ui/label";
import { useFilter } from "@/admin/hooks/useFilter";
import ViewClientProfileDialog from "./components/ViewClientProfileDialog";
import HiringCompanyCreateEmailDialog from "./components/HiringCompanyCreateEmailDialog";
import {
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Tooltip,
} from "@/components/ui/tooltip";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import SuspendClientAlertDialog from "./components/SuspendClient";

const HiringCompanies = (props: Props) => {
  const [filterValue, setFilterValue] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isDialogOpen, setDialogOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isSuspended, setIsSuspended] = useState<boolean>(false);
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [isClientProfileDialogOpen, setIsClientProfielDialogOpen] =
    useState<boolean>(false);
  const [isDialogSuspensionOpen, setDialogSuspensionOpen] =
    useState<boolean>(false);
  const [isCreateEmailDialogOpen, setIsCreateEmailDialogOpen] =
    useState<boolean>(false);
  // Use the custom hook for pagination.
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("DateVerified", "desc");
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuReportOpen, setMenuReportOpen] = useState(false);
  const [selectAll, setSelectAll] = useState<boolean>(false);
  // Initialize query parameters using hook values.
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    advanceSearch: {
      searchCompanyName: "",
      searchCountry: "",
      searchLocation: "",
      searchNoOfEmployees: "",
      searchIndustry: "",
      searchCompanyEmail: "",
      searchPhoneNumber: "",
      searchLandLine: "",
      verifiedDateFrom: null,
      verifiedDateTo: null,
      dateRegisteredFrom: null,
      dateRegisteredTo: null,
    },
  });
  const [fetchAll, setFetchAll] = useState<boolean>(false);
  const [checkedRows, setCheckedRows] = useState(new Map());
  const [includedIds, setIncludedIds] = useState<Set<string>>(new Set()); // individual selections
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set()); // deselections if selectAll
  const [menuType, setMenuType] = useState<"selected" | "all">("selected");
  const {
    data: hiringCompaniesData,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["hiringCompaniesData", { queryParams }],
    queryFn: () => getAllHiringCompanies(queryParams),
    staleTime: 5000,
    enabled: trigger || isOnLoad || triggerFilter,
  });

  const { data: hiringCompaniesEmail } = useQuery({
    queryKey: ["hiringCompaniesEmails"],
    queryFn: () => getAllHiringCompaniesEmail(),
  });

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
  useEffect(() => {
    if (filterValue === "") {
      handleFilter("");
    }
  }, [filterValue]);

  const allClientsQuery = useQuery({
    queryKey: ["allClients"],
    queryFn: getAllHiringCompaniesClients,
    enabled: fetchAll,
  });

  const count = useQuery({
    queryKey: ["countData"],
    queryFn: () => getCount(),
    enabled: !isLoading,
  });
  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Generating report...", { id: "generate-report" });
    },
    mutationFn: generateExcel,
    onSuccess: ({ data, headers }) => {
      if (data instanceof ArrayBuffer) {
        const blob = new Blob([data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        // Default file name
        let fileName = "hiring_companies.xlsx";

        // Extract filename from content-disposition header
        const contentDisposition = headers["content-disposition"];
        console.log(contentDisposition);
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(
            /filename\*?=['"]?(?:UTF-8'')?([^;"\n]*)/i
          );
          if (filenameMatch?.[1]) {
            fileName = decodeURIComponent(filenameMatch[1]); // Decode URL-encoded filename
          }
        }

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        toast.success("Successfully generated report");
      } else {
        console.error("Error: Data received is not a valid ArrayBuffer");
      }
      toast.dismiss("generate-report");
    },
    onError: (error) => {
      toast.dismiss("generate-report");
      toast.error("Error generation report");
      console.error("Error generating Excel file:", error);
    },
  });

  const handleAdvanceSearch = (query: AdvanceSearchFormValues) => {
    const queryparams: QueryParams = {
      page: page + 1,
      pageSize: pageSize,
      sortBy: sortBy,
      sortOrder: sortOrder,
      searchTerm: searchTerm,
      advanceSearch: {
        searchCompanyName: query.searchCompanyName || "",
        searchCountry: query.searchCountry || "",
        searchLocation: query.searchLocation || "",
        searchNoOfEmployees: query.searchNoOfEmployees || "",
        searchIndustry: query.searchIndustry || "",
        searchCompanyEmail: query.searchCompanyEmail || "",
        searchPhoneNumber: query.searchPhoneNumber || "",
        searchLandLine: query.searchLandline || "",
        verifiedDateFrom: query.verifiedDateFrom
          ? new Date(query.verifiedDateFrom)
          : null,
        verifiedDateTo: query.verifiedDateTo
          ? new Date(query.verifiedDateTo)
          : null,
        dateRegisteredFrom: query.dateRegisteredFrom
          ? new Date(query.dateRegisteredFrom)
          : null,
        dateRegisteredTo: query.dateRegisteredTo
          ? new Date(query.dateRegisteredTo)
          : null,
      },
    };
    setFilterValue("");
    handleFilter("");
    setQueryParams(queryparams);
    setTrigger(true);
  };

  const handleGenerateReport = (type: "selected" | "all") => {
    if (type === "selected") {
      if (checkedRows.size === 0) {
        toast.error("Please select atleast 1 client");
        return;
      } else {
        mutation.mutate(
          Array.from(checkedRows.values()).map((row) => row.appUserId)
        );
      }
      setMenuReportOpen(false);
    }
    if (type === "all") {
      getAllHiringCompaniesClients().then((res) => {
        if (!res?.data || res.data.length === 0) {
          toast.error("No clients available to generate report");
          return;
        }
        const allIds = res.data.map((row) => row.appUserId);
        mutation.mutate(allIds);
      });
    }

    setMenuReportOpen(false);
  };

  const handleCheckAll = (
    checked: boolean,
    pageRows: HiringCompaniesModel[]
  ) => {
    if (selectAll) {
      const newExcluded = new Set(excludedIds);
      pageRows.forEach((row) => {
        if (checked) newExcluded.delete(row.appUserId);
        else newExcluded.add(row.appUserId);
      });
      setExcludedIds(newExcluded);
    } else {
      const newIncluded = new Set(includedIds);
      pageRows.forEach((row) => {
        if (checked) newIncluded.add(row.appUserId);
        else newIncluded.delete(row.appUserId);
      });
      setIncludedIds(newIncluded);
    }
  };
  const handleCheckSingle = (value, row) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        updatedCheckedRows.set(row.original.appUserId, {
          companyName: row.original.companyName,
          companyEmail: row.original.companyEmail, // Attach appUserId
          appUserId: row.original.appUserId, // Attach appUserId
        });
      } else {
        updatedCheckedRows.delete(row.original.appUserId);
      }

      return updatedCheckedRows;
    });
  };
  const columns: ColumnDef<HiringCompaniesModel>[] = [
    {
      id: "appUserId",

      cell: ({ row }) => (
        <Checkbox
          checked={checkedRows.has(row.original.appUserId)}
          onCheckedChange={(value) => handleCheckSingle(value, row)}
        />
      ),
    },
    {
      accessorKey: "companyId",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">
          Company ID
        </Label>
      ),
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          // onClick={() => {
          //   const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
          //   setSortBy("CompanyName");
          //   setSortOrder(newSortOrder);
          // }}
        >
          Company Name
          {/* <ArrowUpDown className="inline-block ml-2 h-4 w-4" /> */}
        </Label>
      ),
      cell: ({ row }) => {
        return (
          <Label
            className="underline cursor-pointer"
            onClick={() => {
              setIsClientProfielDialogOpen(true);
              setSelectedRow(row.original.appUserId);
            }}
          >
            {row.original.companyName}
          </Label>
        );
      },
    },
    {
      accessorKey: "country",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">Country</Label>
      ),
    },
    {
      accessorKey: "phoneNumber",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">
          Phone Number
        </Label>
      ),
    },
    {
      accessorKey: "companyEmail",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">
          Company Email
        </Label>
      ),
    },
    {
      accessorKey: "industry",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">Industry</Label>
      ),
    },
    {
      accessorKey: "personInCharge",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">
          Person In Charge
        </Label>
      ),
    },
    {
      accessorKey: "dateVerified",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("DateVerified");
            setSortOrder(newSortOrder);
          }}
        >
          Date Verified
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),

      cell: ({ row }) => {
        const dateVerified = row.original.dateVerified;
        const date = new Date(dateVerified);
        return format(date, "MMMM dd, yyyy");
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Status");
            setSortOrder(newSortOrder);
          }}
        >
          Credit Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
          {/* {sortBy === "Status" ? (
            sortOrder === "asc" ? (
              <ArrowUpDown className="ml-2 h-4 w-4" />
            ) : (
              <ArrowUpDown className="ml-2 h-4 w-4" />
            )
          ) : null} */}
        </Label>
      ),
      cell: ({ row }) => {
        const status = row.original.status;
        return status ? (
          <div
            className="w-[65px] text-xs font-semibold rounded p-1 px-2
            bg-blue-100 text-blue-800 border border-blue-400 text-center"
          >
            Active
          </div>
        ) : (
          <div
            className="w-[65px] text-xs font-semibold rounded p-1 px-2
            bg-red-100 text-red-800 border border-red-400 text-center"
          >
            Inactive
          </div>
        );
      },
    },
    {
      accessorKey: "dateRegistered",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("CreateDate");
            setSortOrder(newSortOrder);
          }}
        >
          Date Registered
          <ArrowUpDown className="ml-2 h-4 w-4" />
          {/* {sortBy === "CreateDate" ? (
            sortOrder === "asc" ? (
              <ArrowUpDown className="ml-2 h-4 w-4" />
            ) : (
              <ArrowUpDown className="ml-2 h-4 w-4" />
            )
          ) : null} */}
        </Label>
      ),
      cell: ({ row }) => {
        const dateRegistered = row.original.dateRegistered;
        return format(dateRegistered, "MMMM dd, yyyy");
      },
    },
    {
      header: "Action",
      cell: ({ row }) => {
        const rowData = row.original;
        return (
          <div className="text-nowrap flex justify-start space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <a href={`/admin/chat?a=${rowData.appUserId}`}>
                    <Button
                      size={"sm"}
                      className=" bg-sky-400 hover:bg-sky-500 text-white"
                    >
                      <MessageCircleMore className="w-full" />
                    </Button>
                  </a>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Chat</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger>
                  <Button
                    size={"sm"}
                    onClick={(e) => {
                      e.preventDefault();
                      setDialogOpen(true);
                      setSelectedRow(rowData.appUserId);
                      console.log(rowData.appUserId);
                    }}
                  >
                    <Eye />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Client</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    size={"sm"}
                    // variant={
                    //   rowData.isSuspended == true ? "outline" : "destructive"
                    // }
                    className={
                      rowData.isSuspended == true
                        ? "bg-yellow-500 hover:bg-yellow-700 text-center"
                        : "bg-gray-200 border border-black-500 hover:bg-grey-700 text-center"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      setDialogSuspensionOpen(true);
                      setSelectedRow(rowData.appUserId);
                      setIsSuspended(rowData.isSuspended);
                      console.log(rowData.isSuspended, "DAta");
                    }}
                  >
                    {rowData.isSuspended == true ? (
                      <MonitorX />
                    ) : (
                      <MonitorPause className="text-black" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {rowData.isSuspended == true ? "Unsuspend" : "Suspend"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];
  const handleEmailDialog = (type: "selected" | "all") => {
    if (type === "selected") {
      setMenuType(type);
      setIsCreateEmailDialogOpen(true);
    }

    if (type === "all") {
      setMenuType(type);
      setFetchAll(true);
      setIsCreateEmailDialogOpen(true);
    }
    setMenuOpen(false);
    // setIsCreateEmailDialogOpen(true);
  };

  console.log(hiringCompaniesData, "Hiring companies");
  return (
    <div className="">
      <div className="flex items-start mb-4 p-1 gap-2">
        <span className="bg-green-100 text-blue-800 px-2 rounded-md font-semibold text-lg">
          {count?.data?.data?.count || 0}
        </span>
        <h2 className="text-xl font-semibold"> Hiring Companies</h2>
      </div>
      <div className="flex justify-between items-end mb-4 ">
        <div className="space-x-2 flex sm:m">
          <DropdownMenu open={menuReportOpen} onOpenChange={setMenuReportOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download />
                <span className="generate-report">Generate Report</span>
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onSelect={() => handleGenerateReport("selected")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Generate report on selected clients ({checkedRows.size ?? 0})
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleGenerateReport("all")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Generate report on all clients (
                  {hiringCompaniesData?.data.totalItems})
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
                  Send email to selected clients ({checkedRows.size ?? 0})
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleEmailDialog("all")}
                  className="cursor-pointer data-[highlighted]:bg-gray-500 data-[highlighted]:text-white"
                >
                  Send email to all clients (
                  {hiringCompaniesData?.data.totalItems})
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {/* <div className="flex items-center gap-3">
          <Button
            variant="outline"
            disabled={checkedRows.size === 0 || mutation.isPending}
            onClick={handleGenerateReport}
          >
            {mutation.isPending ? (
              <>
                Downloading...
                <Spinner size="small" className="ml-2 text-slate-500" />
              </>
            ) : (
              "Generate Report"
            )}
          </Button>
          {/* <Button disabled={!isRowSelected}>Download Profile</Button> 
          <Button onClick={() => setIsCreateEmailDialogOpen(true)}>
            Send Email
          </Button>
        </div>*/}

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => setIsOpen(true)}>
            Advance Search <Filter />
          </Button>
          <Input
            placeholder="Filter search key..."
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
            data={hiringCompaniesData?.data?.items || []}
            columns={columns}
            isLoading={isLoading}
            sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
            pageCount={hiringCompaniesData?.data?.totalPages || 0}
            onSortingChange={(newSorting) => {
              if (newSorting.length) {
                setSortBy(newSorting[0].id);
                setSortOrder(newSorting[0].desc ? "desc" : "asc");
              }
            }}
            pagination={{
              pageSize: pageSize,
              pageIndex: page,
              pageCount: hiringCompaniesData?.data?.totalPages || 1,
              hasNextPage: hiringCompaniesData?.data?.hasNextPage || false,
              hasPreviousPage:
                hiringCompaniesData?.data?.hasPreviousPage || false,
            }}
            onPageSizeChange={handlePageSizeChange}
            onPageIndexChange={handlePageChange}
            tableHeight={null}
          />
        </div>
      </div>

      <HiringComapnyDetailsDialog
        isOpen={isDialogOpen}
        onClose={setDialogOpen}
        hiringCompanyId={selectedRow}
      />
      <AdvanceSearchSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onSearch={handleAdvanceSearch}
        currentSearchFieldValues={undefined}
      />
      <ViewClientProfileDialog
        open={isClientProfileDialogOpen}
        isOpen={setIsClientProfielDialogOpen}
        clientId={selectedRow}
      />
      <HiringCompanyCreateEmailDialog
        open={isCreateEmailDialogOpen}
        isOpen={setIsCreateEmailDialogOpen}
        companyDetails={
          // if "all users" was clicked, send all current data
          menuType === "all"
            ? hiringCompaniesEmail?.data || []
            : Array.from(checkedRows.values())
        }
      />

      <SuspendClientAlertDialog
        isOpen={isDialogSuspensionOpen}
        onOpenChange={setDialogSuspensionOpen}
        clientId={selectedRow}
        isSuspended={isSuspended}
      />
    </div>
  );
};

export default HiringCompanies;
