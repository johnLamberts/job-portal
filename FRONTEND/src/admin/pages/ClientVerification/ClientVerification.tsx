// type Props = {}
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { IClient } from "@/models/clientModels/Client";

import { Button } from "@/components/ui/button";
import { useState } from "react";

import DataTable from "@/admin/shared/DataTable";
import { formatDate } from "@/helpers/dateFormatter";
import { getCompanyProfile } from "@/services/client/ClientProfile/clientProfileService";
import { useQuery } from "@tanstack/react-query";

const ClientAccounts = () => {
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [sortBy, setSortBy] = useState<string>("username");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  //Filters
  const [isVerifiedFilter, setIsVerifiedFilter] = useState<string | undefined>(
    undefined
  );
  //  const { data:clients, isLoading, error } = useQuery(
  //   ["clients", pagination, sorting],
  //   () => getCompanyProfile() // Adjust the API call to include sorting
  // );

  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [isDialogOpen, setDialogOpen] = useState<boolean>(false);
  const [isAccountVerifyDialogOpen, setIsAccountVerifyDialogOpen] =
    useState<boolean>(false);

  const [isRowSelected, setIsRowSelected] = useState(false);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["clients", page, pageSize, sortBy, sortOrder, searchTerm],
    queryFn: () =>
      getCompanyProfile({
        page: page,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm,
      }),

    staleTime: 5000,
    enabled: searchTerm == "", // Ensure this is set to trigger when query should run
  });

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    refetch(); // Refetch when page changes
  };

  const columns: ColumnDef<IClient, unknown>[] = [
    {
      accessorKey: "no",
      header: () => {
        return <div className="flex justify-center">No.</div>;
      },
      cell: ({ row }) => (
        <div className="flex justify-center">{row.index + 1}</div>
      ),
    },
    {
      accessorKey: "AppUserId",
      header: "Client ID",
      cell: ({ row }) => <div>{row.original.AppUserId}</div>,
    },
    {
      accessorKey: "CompanyName",
      header: "Company Name",
      cell: ({ row }) => <div>{row.original.CompanyName}</div>,
    },
    {
      accessorKey: "CompanyType",
      header: "Company Type",
      cell: ({ row }) => <div>{row.original.CompanyType}</div>,
    },
    {
      accessorKey: "Industry",
      header: "Industry",
      cell: ({ row }) => <div>{row.original.Industry}</div>,
    },
    {
      accessorKey: "VerificationStatus",
      header: "Verification Status",
      cell: ({ row }) => <div>{row.original.status}</div>,
    },
    {
      accessorKey: "DateVerified",
      header: "Date Verified",
      cell: ({ row }) => <div>{formatDate(row.original.DateVerified)}</div>,
    },
    {
      id: "actions",
      header: () => <div className="flex justify-center">Actions</div>,
      cell: ({ row }) => {
        const clientRow = row.original;

        return (
          <div className="flex items-center justify-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDialogOpen(true);
                setSelectedClient(clientRow);
              }}
            >
              View
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                setIsAccountVerifyDialogOpen(true);
                setSelectedClient(clientRow);
              }}
            >
              Verify
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold">User Master</h2>
      </div>

      {/* <div className="flex justify-between mb-4 items-center">
          <div className="flex gap-2">
            <Input
              placeholder="Filter emails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-[300px] rounded text-primary"
            />
            <Button onClick={handleButtonClick} disabled={isLoading}>
              Search <Search />
            </Button>
          </div>
        </div> */}

      <DataTable
        data={data?.items || []}
        columns={columns}
        isLoading={isLoading}
        tableHeight="h-[calc(100vh-280px)]"
        sorting={sorting}
        pageCount={data?.totalPages || 0}
        onPaginationChange={handlePageChange} // Handle pagination changes
      />

      {/* <CreateAccountDialog
          isOpen={isCreateAccountDialogOpen}
          onOpenChange={setIsCreateAccountDialogOpen}
        />
        <UpdateAccountDialog 
          isOpen={isUpdateAccountDialogOpen} 
          onOpenChange={setIsUpdateAccountDialogOpen} 
          userId={selectedAccount}
        />
        <UpdateAccessDialog
          isOpen={isUpdateAccessDialogOpen}
          onOpenChange={setIsUpdateAccessDialogOpen}
          accountToUpdate={selectedAccount}
        /> */}
    </>
  );
};

export default ClientAccounts;
