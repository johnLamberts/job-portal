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
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import {
  generateExcel,
  getAllrecruitmentCompaniesEmail,
  getAllRecruitmentFirms,
  getAllRecruitmentFirmsClients,
  getCount,
} from "@/services/admin/recuirmentfirms/recruimentfirms-service";
import { RecruimentFirmsModel } from "@/models/adminModels/recruimentfirms";
import RecruitmentFirmDetailsDialog from "./components/RecruitmentFirmDetailsDialog";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { QueryParams } from "@/models/adminModels/queryparams";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Label } from "@/components/ui/label";
import ViewClientProfileDialog from "./components/ViewClientProfileDialog";
import RecruitmentFirmsCreateEmailDialog from "./components/RecruitmentFirmCreateEmailDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import SuspendClientAlertDialog from "./components/SuspendClient";

const RecruimentFirms = (props: Props) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isDialogOpen, setDialogOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isRowSelected, setIsRowSelected] = useState(false);
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [isSuspended, setIsSuspended] = useState<boolean>(false);
  const [filterValue, setFilterValue] = useState<string>("");
  const [isDialogSuspensionOpen, setDialogSuspensionOpen] =
    useState<boolean>(false);
  const [isClientProfileDialogOpen, setIsClientProfielDialogOpen] =
    useState<boolean>(false);
  const [isCreateEmailDialogOpen, setIsCreateEmailDialogOpen] =
    useState<boolean>(false);
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("DateVerified", "desc");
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

  const [checkedRows, setCheckedRows] = useState(new Map());
  const [menuType, setMenuType] = useState<"selected" | "all">("selected");
  const [fetchAll, setFetchAll] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuReportOpen, setMenuReportOpen] = useState(false);
  const {
    data: recruitmentFirmsData,
    error,
    isLoading,
  } = useQuery({
    queryKey: ["recruitmentFirmsData", { queryParams }],
    queryFn: () => getAllRecruitmentFirms(queryParams),
    staleTime: 5000,
    enabled: trigger || isOnLoad,
  });

  const { data: recruitmentCompaniesEmail } = useQuery({
    queryKey: ["recruitmentCompaniesEmails"],
    queryFn: () => getAllrecruitmentCompaniesEmail(),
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
  const count = useQuery({
    queryKey: ["countData"],
    queryFn: () => getCount(),
    enabled: !isLoading,
  });
  const allClientsQuery = useQuery({
    queryKey: ["allClients"],
    queryFn: getAllRecruitmentFirmsClients,
    enabled: fetchAll,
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
        let fileName = "recruitment_firms.xlsx";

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

  const handleOpenAdvanceSearchSheet = () => {
    setIsOpen(true);
  };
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
    setSearchTerm("");
    setFilterValue("");
    setQueryParams(queryparams);
    setTrigger(true);
  };
  const handleFilter = () => {
    setSearchTerm(filterValue);
    setTrigger(true);
  };
  // const handleGenerateReport = () => {
  //   mutation.mutate(
  //     Array.from(checkedRows.values()).map((row) => row.appUserId)
  //   );
  // };

  const handleCheckAll = (value, table) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        // Add all rows from the current page using companyEmail as the key
        table.getRowModel().rows.forEach((row) => {
          updatedCheckedRows.set(row.original.appUserId, {
            companyName: row.original.companyName,
            companyEmail: row.original.companyEmail, // Attach appUserId
            appUserId: row.original.appUserId,
          });
        });
      } else {
        // Remove all rows from the current page
        table.getRowModel().rows.forEach((row) => {
          updatedCheckedRows.delete(row.original.appUserId);
        });
      }

      return updatedCheckedRows; // Persist selected rows across pages
    });
  };

  const handleCheckSingle = (value, row) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        updatedCheckedRows.set(row.original.appUserId, {
          companyName: row.original.companyName,
          companyEmail: row.original.companyEmail, // Attach appUserId
          appUserId: row.original.appUserId,
        });
      } else {
        updatedCheckedRows.delete(row.original.appUserId);
      }

      return updatedCheckedRows;
    });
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
      getAllRecruitmentFirmsClients().then((res) => {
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
  const columns: ColumnDef<RecruimentFirmsModel>[] = [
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
        <Label className="text-nowrap cursor-pointer font-bold">
          Company Name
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
        const date = row.original.dateVerified;

        if (!date) {
          return <div>Unverified</div>;
        }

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
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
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
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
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
                <TooltipTrigger asChild>
                  <a href={`/admin/chat?a=${rowData.appUserId}`}>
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

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={() => {
                      setDialogOpen(true);
                      setSelectedRow(rowData.appUserId);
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

  return (
    <>
      <div className="flex items-start mb-4 p-1 gap-2">
        <span className="bg-green-100 text-blue-800 px-2 rounded-md font-semibold text-lg">
          {count?.data?.data?.count || 0}
        </span>
        <h2 className="text-xl font-semibold"> Recruitment Firms</h2>
      </div>

      <div className="flex justify-between items-end mb-4">
        <div className="space-x-2 flex sm:mr-2">
          <DropdownMenu open={menuReportOpen} onOpenChange={setMenuReportOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download />
                <span className="generate-report">Generate Report</span>{" "}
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
                  {recruitmentFirmsData?.data.totalItems ?? 0})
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
                  {recruitmentFirmsData?.data.totalItems ?? 0})
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {/* <div className="flex items-center gap-3">
          <Button
            variant="outline"
            disabled={checkedRows.length === 0}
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
          <Button disabled={!isRowSelected}>Download Profile</Button>
          <Button onClick={() => setIsCreateEmailDialogOpen(true)}>
            Send Email
          </Button>
        </div> */}

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleOpenAdvanceSearchSheet}>
            Advance Search <Filter />
          </Button>
          <Input
            placeholder="Filter search key..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter();
              }
            }}
          />
          <Button
            onClick={(e) => {
              e.preventDefault();
              setSearchTerm(filterValue);
            }}
          >
            <MagnifyingGlassIcon />
          </Button>
        </div>
      </div>

      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={recruitmentFirmsData?.data?.items || []}
            columns={columns}
            isLoading={isLoading}
            sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
            pageCount={recruitmentFirmsData?.data?.totalPages || 0}
            onSortingChange={(newSorting) => {
              if (newSorting.length) {
                setSortBy(newSorting[0].id);
                setSortOrder(newSorting[0].desc ? "desc" : "asc");
              }
            }}
            pagination={{
              pageSize: pageSize,
              pageIndex: page,
              pageCount: recruitmentFirmsData?.data?.totalPages || 1,
              hasNextPage: recruitmentFirmsData?.data?.hasNextPage || false,
              hasPreviousPage:
                recruitmentFirmsData?.data?.hasPreviousPage || false,
            }}
            onPageSizeChange={handlePageSizeChange}
            onPageIndexChange={handlePageChange}
            tableHeight={null}
          />
        </div>
      </div>

      <RecruitmentFirmDetailsDialog
        isOpen={isDialogOpen}
        onClose={setDialogOpen}
        recruitmentFirmId={selectedRow}
      />
      <AdvanceSearchSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onSearch={handleAdvanceSearch}
      />
      <ViewClientProfileDialog
        open={isClientProfileDialogOpen}
        isOpen={setIsClientProfielDialogOpen}
        clientId={selectedRow}
      />

      <RecruitmentFirmsCreateEmailDialog
        open={isCreateEmailDialogOpen}
        isOpen={setIsCreateEmailDialogOpen}
        companyDetails={
          // if "all users" was clicked, send all current data
          menuType === "all"
            ? recruitmentCompaniesEmail?.data || []
            : Array.from(checkedRows.values())
        }
      />
      <SuspendClientAlertDialog
        isOpen={isDialogSuspensionOpen}
        onOpenChange={setDialogSuspensionOpen}
        clientId={selectedRow}
        isSuspended={isSuspended}
      />
    </>
  );
};

export default RecruimentFirms;
