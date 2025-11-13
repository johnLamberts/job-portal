import { Input } from "@/components/ui/input";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  KeyRound,
  LockKeyhole,
  Pencil,
  Search,
  Trash,
  UserRoundPlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import UpdateAccessDialog from "./components/UpdateAccessDialog";
import CreateAccountDialog from "./components/CreateAccountDialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteUser,
  getUserMasterTable,
} from "@/services/admin/usermaster/usermaster";
import { ArrowUpDown } from "lucide-react";

import { IUserMaster, QueryParams } from "@/models/adminModels/usermaster";
import { toast } from "sonner";
import UpdateAccountDialog from "./components/UpdateAccountDialog";
import { formatDate } from "@/helpers/dateFormatter";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { Label } from "@/components/ui/label";
import ChangePasswordDialog from "./components/ChangePasswordDialog";
import {
  TooltipTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
import { useFilter } from "@/admin/hooks/useFilter";

type Props = {};

const UserMaster = (props: Props) => {
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const [selectedRow, setSelectedRow] = useState<string | null>("");
  const [filterValue, setFilterValue] = useState<string>("");
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [isCreateAccountDialogOpen, setIsCreateAccountDialogOpen] =
    useState(false);
  const [isUpdateAccountDialogOpen, setIsUpdateAccountDialogOpen] =
    useState(false);
  const [isUpdateAccessDialogOpen, setIsUpdateAccessDialogOpen] =
    useState(false);
  const [isDeleteDialogOpen, setisDeleteDialogOpen] = useState(false);
  const [isChangePasswordDialogOpen, setIsChangePasswordDiaglogOpen] =
    useState(false);
  const [showAppUserId, setShowAppUserId] = useState(false);
  // Use the custom hook for pagination.
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("CreatedDate", "desc");

  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [triggerQuery, setTriggerQuery] = useState(false);
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page + 1,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
  });

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["adminData", queryParams],
    queryFn: () =>
      getUserMasterTable({
        page: page + 1,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm,
      }),

    staleTime: 5000,
    //enabled: searchTerm == "", // Ensure this is set to trigger when query should run
  });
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
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    onMutate: () => {
      toast.loading("Deleting user...", {
        id: "delete-user",
      });
    },
    mutationFn: deleteUser,
    onSuccess: (success: any) => {
      toast.dismiss("delete-user");
      toast.success(success.message);
      queryClient.invalidateQueries({ queryKey: ["adminData"] });
    },
    onError: (error: any) => {
      toast.dismiss("delete-user");
      toast.error(error?.response?.data?.message || "Failed to delete user.");
    },
  });

  // Handle search button click and refetch the data
  const handleButtonClick = () => {
    //console.log(filterValue);
    setFilterValue(filterValue);
  };
  // const handleDeleteButtonClick = (appUserId: string) => {
  //   console.log(appUserId);
  //   deleteMutation.mutate(appUserId);
  // };
  const handleDelete = async (userId: string) => {
    const isConfirmed = await confirmSubmission();
    console.log("isConfirmed", userId, isConfirmed);
    if (isConfirmed) {
      deleteMutation.mutate(userId);
    }
  };
  const confirmSubmission = () => {
    return new Promise<boolean>((resolve) => {
      setConfirmResolve(() => resolve);
      setIsConfirmationDialogOpen(true);
    });
  };
  const handleConfirm = (confirmed: boolean) => {
    //console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setIsConfirmationDialogOpen(false);
  };
  const columns: ColumnDef<IUserMaster, unknown>[] = [
    ...(showAppUserId
      ? [
          {
            accessorKey: "adminUserId",
            header: "",
          },
        ]
      : []),
    {
      accessorKey: "employeeId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("employeeId");
            setSortOrder(newSortOrder);
          }}
        >
          Employee ID
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "fullName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("firstName");
            setSortOrder(newSortOrder);
          }}
        >
          Full Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "username",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("username");
            setSortOrder(newSortOrder);
          }}
        >
          Username
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "position",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          // onClick={() => {
          //   const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
          //   setSortBy("position");
          //   setSortOrder(newSortOrder);
          // }}
        >
          Position
          {/* <ArrowUpDown className="inline-block ml-2 h-4 w-4" /> */}
        </Label>
      ),
    },
    {
      accessorKey: "role",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("role");
            setSortOrder(newSortOrder);
          }}
        >
          Role
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "email",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("AdminUser.Email");
            setSortOrder(newSortOrder);
          }}
        >
          Email Address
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
            setSortBy("status");
            setSortOrder(newSortOrder);
          }}
        >
          Status
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "createId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createdID");
            setSortOrder(newSortOrder);
          }}
        >
          Created By
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "createDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("CreatedDate");
            setSortOrder(newSortOrder);
          }}
        >
          Created Date
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return formatDate(row.original.createDate);
      },
    },
    {
      accessorKey: "updateId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("UpdatedID");
            setSortOrder(newSortOrder);
          }}
        >
          Updated By
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "updateDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("updatedDate");
            setSortOrder(newSortOrder);
          }}
        >
          Updated Date
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return formatDate(row.original.updateDate);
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
        const userId = accountRow.adminUserId;
        return (
          <div className="flex justify-center items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedAccount(userId);
                      setIsUpdateAccountDialogOpen(true);
                    }}
                  >
                    <Pencil size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Info</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedAccount(userId);
                      setIsUpdateAccessDialogOpen(true);
                    }}
                  >
                    <KeyRound size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Access</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedAccount(userId);
                      setIsChangePasswordDiaglogOpen(true);
                    }}
                  >
                    <LockKeyhole size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Password</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size={"sm"}
                    variant="destructive"
                    onClick={() => {
                      setSelectedRow(userId);
                      handleDelete(userId);
                    }}
                  >
                    <Trash />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Delete User</p>
                </TooltipContent>
              </Tooltip>
              {/* 
                <SharedAlertDialog
                  isOpen={isDeleteDialogOpen}
                  onOpenChange={setisDeleteDialogOpen}
                  title="Delete Account"
                  description="Are you sure you want to delete this account?"
                  onAction={() => handleDeleteButtonClick(userId)}
                  triggerText="Delete"
                  variant="destructive"
                /> */}
            </TooltipProvider>
          </div>
        );
      },
    },
  ];

  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        setDimensions({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      };
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }
  }, []);

  console.log(dimensions.width, dimensions.height, "Screen size");

  return (
    <div className="main">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold ">User Master</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <Button
          variant="default"
          disabled={isLoading}
          onClick={() => setIsCreateAccountDialogOpen(true)}
        >
          <UserRoundPlus size={20} className="mr-2" />
          Add User
        </Button>

        <div className="flex gap-2">
          <Input
            placeholder="Filter username..."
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
            Search <Search />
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
              pageSize: pageSize,
              pageIndex: page,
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

      <CreateAccountDialog
        isOpen={isCreateAccountDialogOpen}
        onOpenChange={setIsCreateAccountDialogOpen}
      />
      <UpdateAccountDialog
        isOpen={isUpdateAccountDialogOpen}
        onOpenChange={setIsUpdateAccountDialogOpen}
        userId={selectedAccount}
      />
      {/* <AccountDetailsDialog
        isOpen={isAccountDetailsDialogOpen}
        onOpenChange={setIsAccountDetailsDialogOpen}
        appUserId={selectedAccount}
      /> */}
      <UpdateAccessDialog
        isOpen={isUpdateAccessDialogOpen}
        onOpenChange={setIsUpdateAccessDialogOpen}
        accountToUpdate={selectedAccount}
      />
      <ChangePasswordDialog
        isOpen={isChangePasswordDialogOpen}
        onOpenChange={setIsChangePasswordDiaglogOpen}
        id={selectedAccount}
      />

      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description={`Are you sure to delete this user?`}
        />
      )}
    </div>
  );
};

export default UserMaster;
