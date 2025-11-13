import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/client/shared/DataTable";
import { Button } from "@/components/ui/button";
import CreateSubAccountDialog from "./components/CreateSubAccountDialog";
import UpdateSubAccountDialog from "./components/UpdateSubAccountDialog";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _subAccountService } from "@/services/client/SubAccount/SubAccountService";
import { ISubAccountResponse } from "@/models/clientModels/SubAccount/ISubAccountResponse";
import { ISubAccountQueryParams } from "@/models/clientModels/SubAccount/ISubAccountQueryModel";
import UpdateSubAccountAccess from "./components/UpdateSubAccountAccess";
import DeleteConfirmationModal from "@/applicants/pages/Profile/components/DeleteConfirmationModal";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { IDeleteSubAccountRequest } from "@/models/clientModels/SubAccount/IDeleteSubAccountRequest";
import { formatDate } from "@/helpers/dateFormatter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Edit, KeyRound, LockKeyhole, Trash2 } from "lucide-react";
import ChangePasswordDialog from "./components/ChangePasswordDialog";

type Props = {};

const SubAccount = (props: Props) => {
  // const [subAccounts, setSubAccounts] = useState<ClientSubAccountRegistrationData[]>([]);
  // const [loading, setLoading] = useState<boolean>(false);
  // const [error, setError] = useState<string | null>(null);
  const [isCreateSubAccountDialogOpen, setIsCreateSubAccountDialogOpen] =
    useState(false);

  const [isUpdateSubAccountDialogOpen, setIsUpdateSubAccountDialogOpen] =
    useState(false);

  const [isUpdateAccessDialogOpen, setIsUpdateAccessDialogOpen] =
    useState(false);
  const [isChangePasswordDialogOpen, setIsChangePasswordDiaglogOpen] =
    useState(false);
  const [isDeleteConfirmationDialogOpen, setIsDeleteConfirmationDialogOpen] =
    useState(false);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedSubAccountToUpdate, setSelectedSubAccountToUpdate] = useState<
    number | null
  >(null);

  const [queryParams, setQueryParams] = useState<ISubAccountQueryParams>({
    name: "",
    pageSize: 10,
    pageNumber: 1,
    sortBy: "CreateDate",
    sortOrder: "desc",
  });

  const {
    data: subAccounts,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _subAccountService.getSubAccounts(queryParams),
    queryKey: ["subAccounts", queryParams],
    refetchOnWindowFocus: false,
  });

  const subAccountColumns: ColumnDef<ISubAccountResponse>[] = [
    {
      accessorKey: "createDate",
      header: "Created Date",
      cell: ({ row }) => {
        return formatDate(row.original.createDate);
      },
    },
    {
      id: "username",
      header: () => <p className="text-center"> Account User Name</p>,
      cell: ({ row }) => <p className="text-center">{row.original.username}</p>,
    },

    {
      id: "companyEmail",
      header: () => <p className="text-center">Company Email Address</p>,
      cell: ({ row }) => (
        <p className="text-center">{row.original.companyEmail}</p>
      ),
    },
    {
      header: "Module Access",
      cell: ({ row }) => {
        const pages = row.original.accessPages;
        if (!pages || pages.length === 0) return <span>No Modules</span>;

        // Group by main page (name + module)
        const grouped = new Map<string, { main: string; subPages: string[] }>();

        pages.forEach((p) => {
          const mainKey = `${p.mainPage.pageName}|${p.mainPage.pageModule}`;

          if (!grouped.has(mainKey)) {
            grouped.set(mainKey, {
              main: p.mainPage.pageName,
              subPages: [],
            });
          }

          // If subPage exists, collect distinct subPages
          if (p.subPage) {
            const subModule = p.subPage.pageModule;
            const current = grouped.get(mainKey)!;
            if (!current.subPages.includes(subModule)) {
              current.subPages.push(subModule);
            }
          }
        });

        // Build display string
        //  const displayText = [...grouped.values()]
        //  .map((g) =>
        //  g.subPages.length > 0
        //  ? `${g.main} → ${g.subPages.join(", ")}
        //  : g.main
        //  )
        //  .join(", ");

        const displayText = [...grouped.values()]
          .map((g) =>
            g.subPages.length > 0 ? `${g.subPages.join(", ")}` : g.main
          )
          .join(", ");
        return <p>{displayText}</p>;
      },
    },

    {
      id: "employeeName",
      header: () => {
        return (
          <div className="flex flex-col items-center">
            <p>Employee Name</p>
            <p>(Last Name, First Name)</p>
          </div>
        );
      },
      cell: ({ row }) => {
        return (
          <p className="text-center">
            {row.original.lastName}, {row.original.firstName}
          </p>
        );
      },
    },

    {
      id: "role",
      header: () => <p className="text-center">Position Title</p>,
      cell: ({ row }) => <p className="text-center">{row.original.role}</p>,
    },

    {
      id: "phoneNumber",
      header: () => <p className="text-center">Contact Number</p>,
      cell: ({ row }) => (
        <p className="text-center">
          {row.original.countryCode} {row.original.phoneNumber}
        </p>
      ),
    },
    {
      id: "actions",
      header: () => {
        return <div className="flex justify-center">Actions</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="flex justify-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={"outline"}
                  onClick={() => {
                    console.log("Sub Account Id clicked: ", row.original.id);
                    setSelectedSubAccountToUpdate(row.original.id);
                    setIsUpdateSubAccountDialogOpen(true);
                  }}
                  size="sm"
                >
                  <Edit />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    console.log("Sub Account Id clicked: ", row.original.id);
                    setSelectedSubAccountToUpdate(row.original.id);
                    setIsUpdateAccessDialogOpen(true);
                  }}
                  size="sm"
                >
                  <KeyRound />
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
                    setSelectedAccount(row.original.username);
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
                  variant={"destructive"}
                  onClick={() => {
                    console.log("Sub Account Id clicked: ", row.original.id);
                    setSelectedSubAccountToUpdate(row.original.id);
                    setIsDeleteConfirmationDialogOpen(true);
                  }}
                  size="sm"
                >
                  <Trash2 />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete</p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  // Pagination Handling
  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageIndex });
  };

  const handleOpenCreateSubAccountDialog = () => {
    setIsCreateSubAccountDialogOpen(true);
  };

  const queryClient = useQueryClient();
  const deleteSubAccountMutation = useMutation({
    onMutate: () => {
      toast.loading("Deleting sub account...", { id: "delete-sub-account" });
    },
    mutationFn: _subAccountService.deleteSubAccount,
    onSuccess: async (data) => {
      toast.dismiss("delete-sub-account");
      await queryClient.invalidateQueries({
        queryKey: ["subAccounts"],
      });
      await queryClient.refetchQueries({
        queryKey: ["subAccounts"],
      });

      toast.success(data.message);
      setIsDeleteConfirmationDialogOpen(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.dismiss("delete-sub-account");
      toast.error(error.response?.data.message);
    },
  });
  const handleDeleteSubAccount = () => {
    if (selectedSubAccountToUpdate) {
      const subAccountToDelete: IDeleteSubAccountRequest = {
        subAccountIdToDelete: selectedSubAccountToUpdate,
      };

      deleteSubAccountMutation.mutate(subAccountToDelete);
    }
  };

  return (
    <div className="grid grid-cols-1 h-[calc(100vh-50px)] bg-background">
      <div className="h-[calc(100vh-100px)] p-5 border border-muted rounded">
        <div className="flex justify-between mb-7">
          <h3 className="text-lg font-medium">Manage Sub Accounts</h3>
          <Button onClick={handleOpenCreateSubAccountDialog}>
            Add Sub Account
          </Button>
        </div>

        {isLoading && <p>Loading subaccounts...</p>}
        {error && <p>Error: {error.message}</p>}

        <DataTable
          data={subAccounts?.items ?? []}
          columns={subAccountColumns}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
          }}
          sorting={undefined}
          pagination={{
            pageSize: subAccounts?.pageSize ?? 1,
            pageIndex: subAccounts?.pageNumber ?? 1,
            pageCount: subAccounts?.totalPages ?? 1,
            hasNextPage: subAccounts?.hasNextPage ?? false,
            hasPreviousPage: subAccounts?.hasPreviousPage ?? false,
          }}
          pageCount={subAccounts?.totalPages ?? 1}
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handlePageIndexChange}
          tableHeight={null}
        />
      </div>

      <CreateSubAccountDialog
        open={isCreateSubAccountDialogOpen}
        onOpenChange={setIsCreateSubAccountDialogOpen}
      />

      <UpdateSubAccountDialog
        subAccountIdToUpdate={selectedSubAccountToUpdate}
        onOpenChange={setIsUpdateSubAccountDialogOpen}
        open={isUpdateSubAccountDialogOpen}
      />

      <UpdateSubAccountAccess
        open={isUpdateAccessDialogOpen}
        subAccountInfoToUpdate={selectedSubAccountToUpdate}
        onOpenChange={setIsUpdateAccessDialogOpen}
      />

      <DeleteConfirmationModal
        title={"Delete Sub Account"}
        description="Deleting this Sub Account deletes all of its data and also remove all the access you've provided/granted for this account. Do you wish to continue?"
        isOpen={isDeleteConfirmationDialogOpen}
        onOpenChange={setIsDeleteConfirmationDialogOpen}
        onConfirm={handleDeleteSubAccount}
      />
      <ChangePasswordDialog
        isOpen={isChangePasswordDialogOpen}
        onOpenChange={setIsChangePasswordDiaglogOpen}
        id={selectedAccount}
      />
    </div>
  );
};

export default SubAccount;
