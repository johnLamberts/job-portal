import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ColumnDef } from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getClientProfile } from "@/services/admin/CreditAuthorization/creditauthorization-service";
import { ArrowUpDown, KeyRound, Search } from "lucide-react";
import UpdateAuthorizationDialog from "@/admin/pages/CreditAuthorization/components/UpdateAuthorizationDialog";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { CreditAuth } from "@/models/adminModels/CreditAuthorization";
import { format } from "date-fns";
import { QueryParams } from "@/models/adminModels/queryparams";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { Label } from "@/components/ui/label";
import { useFilter } from "@/admin/hooks/useFilter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
//
type Props = {};

const CreditAuthorization = (props: Props) => {
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [filterValue, setFilterValue] = useState<string>("");
  const [isUpdateAuthorizationDialog, setIsUpdateAuthorizationDialogOpen] =
    useState(false);
  const [showAppUserId, setShowAppUserId] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [companyName, setCompanyName] = useState<string>("");

  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);
  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("CreateDate", "desc");
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
  });
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["clientData", queryParams],
    queryFn: () => getClientProfile(queryParams),
    staleTime: 5000,
  });
  // Handle search button click and refetch the data
  const handleButtonClick = () => {
    console.log(filterValue);
    setFilterValue(filterValue);
  };
  useEffect(() => {
    if (filterValue === "") {
      handleFilter("");
    }
  }, [filterValue]);
  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);
  const columns: ColumnDef<CreditAuth, unknown>[] = [
    {
      id: "no",
      header: "No.",
      cell: ({ row }) => row.index + 1, // Auto-incrementing row number
    },
    ...(showAppUserId
      ? [
          {
            accessorKey: "appUserId",
            header: "",
          },
        ]
      : []),
    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("companyName");
            setSortOrder(newSortOrder);
          }}
        >
          Company Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "companyType",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("companyType");
            setSortOrder(newSortOrder);
          }}
        >
          Company Type
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "industry",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("industry");
            setSortOrder(newSortOrder);
          }}
        >
          Industry
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("VerificationStatus");
            setSortOrder(newSortOrder);
          }}
        >
          Status
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const status = row.original.status;
        return status ? (
          <div
            className="w-fit text-xs font-semibold rounded p-1 px-2
            bg-blue-100 text-blue-800 border border-blue-400"
          >
            Verified
          </div>
        ) : (
          <div
            className="w-fit text-xs font-semibold rounded p-1 px-2
            bg-red-100 text-red-800 border border-red-400"
          >
            Unverified
          </div>
        );
      },
    },
    {
      accessorKey: "dateVerified",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("dateVerified");
            setSortOrder(newSortOrder);
          }}
        >
          Date Verified
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return format(new Date(row.original.dateVerified), "MMMM dd, yyyy");
      },
    },
    {
      id: "actions",
      header: () => (
        <div className="flex justify-center">
          <div>Action</div>
        </div>
      ),
      cell: ({ row }) => {
        const accountRow = row.original;
        const userId = accountRow.appUserId;
        return (
          <div className="flex justify-center items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={() => {
                      console.log(accountRow.status);
                      setIsVerified(accountRow.status);
                      setSelectedAccount(userId);
                      setCompanyName(accountRow.companyName);
                      setIsUpdateAuthorizationDialogOpen(true);
                    }}
                  >
                    <KeyRound size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Access</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];

  // const handlePageChange = (newPage: number) => {
  //   setPage(newPage);
  // };

  // const handlePageSizeChange = (newSize: number) => {
  //   setPageSize(newSize);
  //   console.log("Page Size", newSize);
  // };

  return (
    <>
      <div className="flex justify-between items-start mb-2">
        <h2 className="text-xl font-semibold">Access Authorization</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <div className="flex gap-2"></div>
        <div className="flex gap-2">
          <Input
            placeholder="Filter Company Name..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter(filterValue);
              }
            }}
            className="w-[300px] rounded text-primary"
          />
          <Button onClick={handleButtonClick} disabled={isLoading}>
            <Search />
          </Button>
        </div>
      </div>
      {/* Comment */}
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={data?.items || []}
            columns={columns || []}
            isLoading={isLoading}
            sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
            onSortingChange={(newSorting) => {
              if (newSorting.length) {
                setSortBy(newSorting[0].id);
                setSortOrder(newSorting[0].desc ? "desc" : "asc");
              }
            }}
            pagination={{
              pageSize: pageSize,
              pageIndex: page,
              pageCount: data?.totalPages || 1,
              hasNextPage: data?.hasNextPage || false,
              hasPreviousPage: data?.hasPreviousPage || false,
            }}
            pageCount={data?.totalPages || 0}
            onPageSizeChange={handlePageSizeChange}
            onPageIndexChange={handlePageChange}
            tableHeight={null}
          />
        </div>
      </div>
      <UpdateAuthorizationDialog
        isOpen={isUpdateAuthorizationDialog}
        onOpenChange={setIsUpdateAuthorizationDialogOpen}
        userId={selectedAccount}
        isVerified={isVerified}
        companyName={companyName}
      />
    </>
  );
};

export default CreditAuthorization;
