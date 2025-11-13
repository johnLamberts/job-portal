import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Button } from "@/components/ui/button";
import { IAccountVerification } from "@/models/adminModels/IAccountVerification";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, MessageCircleMore, Search } from "lucide-react";
import { useEffect, useState } from "react";
import VerifyClientInfo from "./components/VerifyClientInfo";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/helpers/dateFormatter";
import {
  getAllUnverifiedClients,
  getCount,
} from "@/services/admin/AccountVerification/AccountVerification-service";
import VerifyClientInfoAbroad from "./components/VerifyClientInfoAbroad";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFilter } from "@/admin/hooks/useFilter";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { QueryParams } from "@/models/adminModels/queryparams";
// import VerifyClientInfoAbroad from "./components/VerifyClientInfoAbroad";

const AccountVerification = () => {
  const [filterValue, setFilterValue] = useState<string>("");
  const [triggerQuery, setTriggerQuery] = useState(false);
  const [isAbroad, setIsAbroad] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [isVerifyClientInfo, setIsVerifyClientInfoOpen] = useState(false);
  const [isVerifyClientInfoAbroadOpen, setIsVerifyClientInfoAbroadOpen] =
    useState(false);

  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("DateVerified", "desc");
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  // Initialize query parameters using hook values.
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["unverifiedClientData", queryParams],
    queryFn: () => getAllUnverifiedClients(queryParams),
    staleTime: 5000,
    enabled: true,
  });

  const unverifiedCount = useQuery({
    queryKey: ["unverifiedCount"],
    queryFn: () => getCount(),
    enabled: !!isLoading,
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
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);
  const handleButtonClick = () => {
    console.log(filterValue);
    setFilterValue(filterValue);
  };

  const columns: ColumnDef<IAccountVerification, unknown>[] = [
    {
      id: "no",
      header: "No.",
      cell: ({ row }) => row.index + 1,
    },
    {
      accessorKey: "companyId",
      header: ({ column }) => "Company ID",
    },
    {
      accessorKey: "dateRegistered",
      header: ({ column }) => "Date Registered",
      cell: ({ row }) => {
        return formatDate(row.original.dateRegistered);
      },
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => "Company Name",
    },
    {
      accessorKey: "companyType",
      header: ({ column }) => "Company Type",
    },
    {
      accessorKey: "country",
      header: ({ column }) => "Philippines or Abroad",
    },
    {
      accessorKey: "biR2303",
      header: ({ column }) => "BIR 2303",
      cell: ({ row }) => {
        const isDocumentExists = row.original.hasFile_BIR2303;
        const companyType = row.original.companyType;
        const abroad = row.original.country === "Abroad";
        if (abroad) {
          return (
            <div className="w-[120px] text-center font-semibold rounded p-1 px-2 bg-gray-100 text-gray-800 border border-gray-400">
              Not Applicable
            </div>
          );
        }
        if (!isDocumentExists && companyType === "Recruitment Firm") {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
              bg-purple-100 text-purple-800 border border-purple-400"
            >
              Not Uploaded
            </div>
          );
        } else if (!isDocumentExists && companyType === "Hiring Company") {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2 
            bg-purple-100 text-purple-800 border border-purple-400"
            >
              Not Uploaded
            </div>
          );
        }
        const documentStatus = row.original.biR2303;
        if (documentStatus === 2) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
          bg-green-100 text-green-800 border border-green-400"
            >
              Accepted
            </div>
          );
        } else if (documentStatus === 1) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
            bg-red-100 text-red-800 border border-red-400"
            >
              Rejected
            </div>
          );
        } else
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
          bg-yellow-100 text-yellow-800 border border-yellow-400"
            >
              To Review
            </div>
          );
      },
    },
    {
      accessorKey: "bp",
      header: ({ column }) => "Business Permit",
      cell: ({ row }) => {
        const isDocumentExists = row.original.hasFile_BP;
        const documentStatus = row.original.bp;
        const abroad = row.original.country === "Abroad";
        if (abroad) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
      bg-gray-100 text-gray-800 border border-gray-400"
            >
              Not Applicable
            </div>
          );
        }

        if (!isDocumentExists) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
      bg-purple-100 text-purple-800 border border-purple-400"
            >
              Not Uploaded
            </div>
          );
        }
        if (documentStatus === 2) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
          bg-green-100 text-green-800 border border-green-400"
            >
              Accepted
            </div>
          );
        } else if (documentStatus === 1) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
          bg-red-100 text-red-800 border border-red-400"
            >
              Rejected
            </div>
          );
        } else
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
        bg-yellow-100 text-yellow-800 border border-yellow-400"
            >
              To Review
            </div>
          );
      },
    },
    {
      accessorKey: "poea",
      header: ({ column }) => "DOLE/POEA License",
      cell: ({ row }) => {
        const companyType = row.original.companyType === "Hiring Company";
        const isDocumentExists = row.original.hasFile_POEA;
        const documentStatus = row.original.poea;
        const abroad = row.original.country === "Abroad";
        if (abroad) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
      bg-gray-100 text-gray-800 border border-gray-400"
            >
              Not Applicable
            </div>
          );
        }

        if (companyType) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
      bg-gray-100 text-gray-800 border border-gray-400"
            >
              Not Applicable
            </div>
          );
        }

        if (!isDocumentExists) {
          return (
            <div
              className="w-[120px] text-center font-semibold rounded p-1 px-2
      bg-purple-100 text-purple-800 border border-purple-400"
            >
              Not Uploaded
            </div>
          );
        } else {
          if (documentStatus === 2) {
            return (
              <div
                className="w-[120px] text-center font-semibold rounded p-1 px-2
            bg-green-100 text-green-800 border border-green-400"
              >
                Accepted
              </div>
            );
          } else if (documentStatus === 1) {
            return (
              <div
                className="w-[120px] text-center font-semibold rounded p-1 px-2
            bg-red-100 text-red-800 border border-red-400"
              >
                Rejected
              </div>
            );
          } else
            return (
              <div
                className="w-[120px] text-center font-semibold rounded p-1 px-2
          bg-yellow-100 text-yellow-800 border border-yellow-400"
              >
                To Review
              </div>
            );
        }
      },
    },
    {
      accessorKey: "verifiedStatus",
      header: ({ column }) => "Status",
    },
    {
      id: "actions",
      header: () => <div className="text-left">Action</div>,
      cell: ({ row }) => {
        const userId = row.original.clientId;
        const isAbroad = row.original.country === "Abroad";
        const applicantRow = row.original.appUserId;

        return (
          <div className="flex justify-center items-center space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a href={`/admin/chat?a=${userId}`}>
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
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedAccount(userId);
                      {
                        row.original.country == "Philippines"
                          ? setIsVerifyClientInfoOpen(true)
                          : setIsVerifyClientInfoAbroadOpen(true);
                      }
                    }}
                  >
                    <Eye />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Verify</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];
  //console.log("data", data?.items);
  return (
    <div>
      <div className="flex items-start mb-4 p-1 gap-2">
        <span className="bg-green-100 text-blue-800 px-2 rounded-md font-semibold text-lg">
          {unverifiedCount?.data?.data?.count || 0}
        </span>
        <h2 className="text-xl font-semibold"> Account Verification</h2>
      </div>

      <div className="flex justify-end mb-4 space-x-2">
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
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={data?.items || []}
            columns={columns}
            isLoading={isLoading}
            pageCount={data?.totalPages || 1}
            sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
            pagination={{
              pageSize: pageSize,
              pageIndex: page,
              pageCount: data?.totalPages || 1,
              hasNextPage: data?.hasNextPage || false,
              hasPreviousPage: data?.hasPreviousPage || false,
            }}
            onPageSizeChange={handlePageSizeChange}
            onPageIndexChange={handlePageChange}
            onSortingChange={(newSorting) => {
              if (newSorting.length) {
                setSortBy(newSorting[0].id);
                setSortOrder(newSorting[0].desc ? "desc" : "asc");
              }
            }}
            tableHeight={null}
          />
        </div>
      </div>

      <VerifyClientInfo
        isOpen={isVerifyClientInfo}
        onOpenChange={setIsVerifyClientInfoOpen}
        clientId={selectedAccount || ""}
      />
      <VerifyClientInfoAbroad
        isOpen={isVerifyClientInfoAbroadOpen}
        onOpenChange={setIsVerifyClientInfoAbroadOpen}
        clientId={selectedAccount || ""}
        isAbroad={isAbroad}
      />
    </div>
  );
};

export default AccountVerification;
