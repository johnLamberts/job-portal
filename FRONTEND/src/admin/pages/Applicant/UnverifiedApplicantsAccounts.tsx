// type Props = {}
// import { fetchClients } from "@/services/clientService";

import { Button } from "@/components/ui/button";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

import ApplicantDetailsDialog from "./components/ApplicantDetailsDialog";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import {
  generateApplicantExcel,
  getAllApplicants,
  getAllUnVerifiedApplicants,
  getAllUnverifiedApplicantsEmail,
} from "@/services/admin/applicant/applicant-service";
import { IApplicant } from "@/models/adminModels/IApplicant";
import { Checkbox } from "@/components/ui/checkbox";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { toast } from "sonner";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { useFilter } from "@/admin/hooks/useFilter";
import { QueryParams } from "@/models/adminModels/queryparams";
import { ArrowUpDown, ChevronDown, Download, Mail } from "lucide-react";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Label } from "@/components/ui/label";
import CreateEmailApplicantDialog from "./components/CreateEmailApplicantDialog";
import { useApplicantCount } from "./hooks/useApplicantCount";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";

const ApplicantAccountsUnVerified = () => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [filterValue, setFilterValue] = useState<string>("");
  const [checkedRows, setCheckedRows] = useState(new Map());
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(
    null
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuType, setMenuType] = useState<"selected" | "all">("selected");
  const [fetchAll, setFetchAll] = useState<boolean>(false);
  const [isCreateEmailDialogOpen, setCreateEmailDialogOpen] =
    useState<boolean>(false);
  const [isOpen, setIsOpen] = useState(false);
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);
  const [menuReportOpen, setMenuReportOpen] = useState(false);
  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("CreateDate");
  const { searchTerm, triggerFilter, handleFilter } = useFilter();
  const applicantCount = useApplicantCount("unverified");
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
  const {
    data: data,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["applicantData", queryParams],
    queryFn: () => getAllUnVerifiedApplicants(queryParams),
    staleTime: 5000,
    enabled: trigger || isOnLoad || triggerFilter,
  });

  const { data: allUnverifiedApplicantsEmail } = useQuery({
    queryKey: ["unverifiedapplicantEmailData", queryParams],
    queryFn: () => getAllUnverifiedApplicantsEmail(),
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
  const handleCheckAll = (value: any, rows: any[]) => {
    setCheckedRows((prevCheckedRows) => {
      const updatedCheckedRows = new Map(prevCheckedRows);

      if (value) {
        rows.forEach((row) => {
          updatedCheckedRows.set(row.original.appUserId, {
            lastName: row.original.lastName,
            email: row.original.userName,
            appUserId: row.original.appUserId,
          });
        });
      } else {
        rows.forEach((row) => {
          updatedCheckedRows.delete(row.original.appUserId);
        });
      }

      return updatedCheckedRows;
    });
  };

  //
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
            setSortBy("firstName");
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
            setSortBy("CreateDate");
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
    // {
    //   id: "actions",
    //   header: () => <div className="justify-center">Action</div>,
    //   cell: ({ row }) => {
    //     const applicantRow = row.original.appUserId;

    //     return (
    //       <div className="">
    //         <TooltipProvider>
    //           <Tooltip>
    //             <TooltipTrigger>
    //               <a href={`/admin/chat?a=${applicantRow}`}>
    //                 <Button
    //                   size={"sm"}
    //                   className=" bg-sky-400 hover:bg-sky-500 text-white"
    //                 >
    //                   <MessageCircleMore />
    //                 </Button>
    //               </a>
    //             </TooltipTrigger>
    //             <TooltipContent>
    //               <p>Chat</p>
    //             </TooltipContent>
    //           </Tooltip>
    //         </TooltipProvider>
    //       </div>
    //     );
    //   },
    // },
  ];
  // const handleAdvanceSearch = (query: AdvanceSearchFormValues) => {
  //   const queryparams: QueryParams = {
  //     page: page + 1,
  //     pageSize: pageSize,
  //     sortBy: sortBy,
  //     sortOrder: sortOrder,
  //     searchTerm: searchTerm,
  //     applicantAdvanceSearch: {
  //       searchUserName: query.searchUserName || "",
  //       searchFirstName: query.searchFirstName || "",
  //       searchLastName: query.searchLastName || "",
  //       searchMiddleName: query.searchMiddleName || "",
  //       searchNickName: query.searchNickName || "",
  //       searchForeignName: query.searchForeignName || "",
  //       searchBirthdate: query.searchBirthdate || "",
  //       searchNationality: query.searchNationality || "",
  //       searchAddress: query.searchAddress || "",
  //       searchCountry: query.searchCountry || "",
  //       searchPhoneNumber: query.searchPhoneNumber || "",
  //     },
  //   };
  //   setFilterValue("");
  //   handleFilter("");
  //   setQueryParams(queryparams);
  //   setTrigger(true);
  // };

  const mutation = useMutation({
    onMutate: () => {
      toast.loading("Generating report...", { id: "generate-report" });
    },
    mutationFn: (ids: string[] | undefined) =>
      generateApplicantExcel(ids ?? [], "unverified"),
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
      console.error(error.message);
    },
  });
  // const handleGenerateReport = () => {
  //   const ids = Array.from(checkedRows.keys());
  //   console.log("ids", ids);
  //   mutation.mutate({ ids: ids.length > 0 ? ids : null, status: "Unverified" });
  // };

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
          toast.error("No applicant available to generate report");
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
      setMenuType(type);
      setFetchAll(true);
      setCreateEmailDialogOpen(true);
    }
    setMenuOpen(false);
    // setIsCreateEmailDialogOpen(true);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-4 p-1">
        <h2 className="text-xl font-semibold">
          <span className="bg-green-100 text-blue-800 px-2 py-1 rounded-md">
            {applicantCount.data?.unverified || 0}
          </span>{" "}
          Unregistered Applicants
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
                <span className="send-email"> Send Email</span> <ChevronDown />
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

      {/* <DataTable
        data={data || []}
        columns={columns}
        isLoading={false}
        tableHeight={"h-[calc(100vh-280px)]"}
        sorting={sorting}
        pageCount={0}
        onPaginationChange={setPagination}
        onSortingChange={function (sorting: any): void {
          throw new Error("Function not implemented.");
        }}
      /> */}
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
            ? allUnverifiedApplicantsEmail || []
            : Array.from(checkedRows.values())
        }
        isUnverified={true}
      />
      {/* <AdvanceSearchSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onSearch={handleAdvanceSearch}
      /> */}
    </>
  );
};

export default ApplicantAccountsUnVerified;
