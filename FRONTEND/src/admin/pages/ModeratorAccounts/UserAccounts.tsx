import { Input } from "@/components/ui/input";
import DataTable from "@/admin/shared/DataTable";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Search, UserRoundPlus } from "lucide-react";
import { useState } from "react";
import AccountDetailsDialog from "./components/AccountDetailsDialog";
import UpdateAccessDialog from "./components/UpdateAccessDialog";
import CreateAccountDialog from "./components/CreateAccountDialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserMaster } from "@/models/adminModels/usermaster";
import { deleteUser, getUserMasterTable } from "@/services/admin/usermaster/usermaster";
import { ArrowUpDown } from "lucide-react";
import { SharedAlertDialog } from "@/admin/shared/DeleteAlertDialog";

type Props = {};

const UserAccounts = (props: Props) => {
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [sortBy, setSortBy] = useState<string>('username');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [isCreateAccountDialogOpen, setIsCreateAccountDialogOpen] = useState(false);
  const [isAccountDetailsDialogOpen, setIsAccountDetailsDialogOpen] = useState(false);
  const [isUpdateAccessDialogOpen, setIsUpdateAccessDialogOpen] = useState(false);
  const [isDeleteDialogOpen,setisDeleteDialogOpen] = useState(false);
  const [showAppUserId, setShowAppUserId] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [triggerQuery, setTriggerQuery] = useState(false);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ['adminData', page, pageSize, sortBy, sortOrder, searchTerm],
    queryFn: () =>
      getUserMasterTable({
        page: page,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm
      }),
    staleTime: 5000,
    enabled: searchTerm == "" ,  // Ensure this is set to trigger when query should run
  });
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onMutate(appUserId) {
      
    },
    onSuccess: () => {
      console.log("success")
      queryClient.invalidateQueries({ queryKey: ['adminData'] });
    },
  });

  // Handle search button click and refetch the data
  const handleButtonClick = () => {
    if (searchTerm.trim()) {
      setTriggerQuery(true);  // Enable the query when the button is clicked
      refetch();               // Manually trigger the query
    } else {
      setTriggerQuery(false);
      alert("Please enter a search query.");
    }
  };
  const handleDeleteButtonClick = (appUserId: string) => {
    console.log(appUserId)
    deleteMutation.mutate(appUserId);
  }


  const columns: ColumnDef<UserMaster, unknown>[] = [
    ...(showAppUserId
      ? [
          {
            accessorKey: "appUserId",
            header: "",
          },
        ]
      : []),
    {
      accessorKey: "employeeId",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
            setSortBy("employeeId");
            setSortOrder(newSortOrder);
          }}
        >
          Employee Id
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "username",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
            setSortBy("username");
            setSortOrder(newSortOrder);
          }}
        >
          Username
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "role",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
            setSortBy("role");
            setSortOrder(newSortOrder);
          }}
        >
          Role
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
            setSortBy("status");
            setSortOrder(newSortOrder);
          }}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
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
        const appUserId = accountRow.appUserId;
        return (
          <div className="flex justify-center items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsAccountDetailsDialogOpen(true);
                setSelectedAccount(accountRow.appUserId);
              }}
            >
              <Eye size={20} />
            </Button>

            <Button
              size="sm"
              onClick={() => setIsUpdateAccessDialogOpen(true)}
            >
              <Pencil size={20} />
            </Button>
            <SharedAlertDialog
              isOpen={isDeleteDialogOpen}
              onOpenChange={setisDeleteDialogOpen}
              title="Delete Account"
              description="Are you sure you want to delete this account?"
              onAction={() => handleDeleteButtonClick(appUserId)}
              triggerText="Delete"
              variant="destructive"
              />
          </div>
        );
      },
    },
  ];

  // Handle pagination change and refetch the data
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    refetch(); // Refetch when page changes
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    refetch(); // Refetch when page size changes
  };

  if (isLoading) return <div>Loading...</div>;
  if (error instanceof Error) return <div>Error: {error.message}</div>;

  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold">User Master</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <Button variant="default" onClick={() => setIsCreateAccountDialogOpen(true)}>
          <UserRoundPlus size={20} className="mr-2" />
          Add User
        </Button>

        <div className="flex gap-2">
          <Input
            placeholder="Filter emails..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-[300px] rounded text-primary"
          />
          <Button onClick={handleButtonClick}>
            Search <Search />
          </Button>
        </div>
      </div>

      <DataTable
        data={data?.items}
        columns={columns}
        isLoading={isLoading}
        tableHeight="h-[calc(100vh-280px)]"
        sorting={sorting}
        pageCount={data?.totalPages || 0}
        onPaginationChange={handlePageChange} // Handle pagination changes
      />

      <CreateAccountDialog
        isOpen={isCreateAccountDialogOpen}
        onOpenChange={setIsCreateAccountDialogOpen}
      />
      <AccountDetailsDialog
        isOpen={isAccountDetailsDialogOpen}
        onOpenChange={setIsAccountDetailsDialogOpen}
        appUserId={selectedAccount}
      />
      <UpdateAccessDialog
        isOpen={isUpdateAccessDialogOpen}
        onOpenChange={setIsUpdateAccessDialogOpen}
        accountToUpdate={null}
      />
    </>
  );
};

export default UserAccounts;
