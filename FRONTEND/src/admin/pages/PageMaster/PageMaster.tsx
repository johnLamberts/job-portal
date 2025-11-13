import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { IPageMaster } from "@/models/adminModels/pagemaster";
import {
  deletePage,
  getPageMasterTable,
  IPageMasterQueryParams,
} from "@/services/admin/pagemaster/pagemaster-service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, Search, UserRoundPlus } from "lucide-react";
import { useState } from "react";
import CreatePageDialog from "./components/CreatePageDialog";
import UpdatePageDialog from "./components/UpdatePageDialog";
import { SharedAlertDialog } from "@/admin/shared/DeleteAlertDialog";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { Label } from "@/components/ui/label";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {};

const PageMaster = (props: Props) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isCreatePageDialogOpen, setIsCreatePageDialogOpen] = useState(false);
  const [isUpdatePageDialogOpen, setIsUpdatePageDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Use the custom hook for pagination.
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort();

  const [queryParams, setQueryParams] = useState<IPageMasterQueryParams>({
    page: page + 1,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    roleName: undefined,
  });

  const {
    data: pageMasterData,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["pageData", queryParams],
    queryFn: () => getPageMasterTable(queryParams),
    staleTime: 5000,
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
    mutationFn: (id: number) => deletePage(id),
    onSuccess: () => {
      console.log("success");
      queryClient.invalidateQueries({ queryKey: ["pageData"] });
    },
  });

  const handleDialogOpen = (pageId: number) => {
    setSelectedId(pageId);
    setIsUpdatePageDialogOpen(true);
  };

  // const handlePageChange = (newPage: number) => {
  //   setPage(newPage);
  //   refetch();
  // };

  const handleButtonClick = () => {
    if (searchTerm.trim()) {
      refetch();
    } else {
      alert("Please enter a search query.");
    }
  };

  const handleDeleteButtonClick = (pageId: number) => {
    console.log(`Delete page with ID: ${pageId}`);
    deleteMutation.mutate(pageId);
  };

  const columns: ColumnDef<IPageMaster, unknown>[] = [
    {
      accessorKey: "pageMasterId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("PageMasterId");
            setSortOrder(newSortOrder);
          }}
        >
          Id
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "pageName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("PageName");
            setSortOrder(newSortOrder);
          }}
        >
          Page Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "pageModule",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("PageModule");
            setSortOrder(newSortOrder);
          }}
        >
          Page Module
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      id: "subPages",
      header: ({ column }) => (
        <Label className="text-nowrap cursor-pointer font-bold">
          Sub Pages
        </Label>
      ),
      cell: ({ row }) => (
        <p className="">
          {row.original.responseSubPageMasterDtos
            .map((s) => s.subPageName)
            .join(", ")}
        </p>
      ),
    },
    {
      accessorKey: "role",
      header: ({ column }) => (
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Label className="text-nowrap cursor-pointer font-bold">
              Role
              <ChevronDown className="inline-block ml-2 h-4 w-4" />
            </Label>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start">
            <DropdownMenuLabel>Role</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={queryParams.roleName}
              onValueChange={(val) =>
                setQueryParams({ ...queryParams, roleName: val })
              }
            >
              <DropdownMenuRadioItem value="Admin">Admin</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="Client">
                Client
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const pageRow = row.original;
        const pageId = pageRow.pageMasterId;
        // State for managing the delete dialog visibility

        return isLoading ? (
          <Skeleton className="h-6 w-24" />
        ) : (
          <div className="flex gap-2 ">
            {/* Update Button */}
            <Button
              size="sm"
              onClick={() => handleDialogOpen(pageRow.pageMasterId)}
            >
              Update
            </Button>

            {/* Delete Confirmation Dialog */}
            <SharedAlertDialog
              isOpen={isDeleteDialogOpen}
              onOpenChange={setIsDeleteDialogOpen}
              title="Delete Account"
              description="Are you sure you want to delete this account?"
              onAction={() => handleDeleteButtonClick(pageId)} // Use correct ID from row data
            />
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold">Page Master</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <Button
          variant="default"
          disabled={isLoading}
          onClick={() => setIsCreatePageDialogOpen(true)}
        >
          <UserRoundPlus size={20} className="mr-2" />
          Add Page
        </Button>

        <div className="flex gap-2">
          <Input
            placeholder="Filter page name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-[300px] rounded text-primary"
          />
          <Button disabled={isLoading} onClick={handleButtonClick}>
            Search <Search />
          </Button>
        </div>
      </div>

      <CreatePageDialog
        isOpen={isCreatePageDialogOpen}
        onOpenChange={setIsCreatePageDialogOpen}
      />

      <UpdatePageDialog
        isOpen={isUpdatePageDialogOpen}
        onOpenChange={setIsUpdatePageDialogOpen}
        pageId={selectedId}
      />

      <DataTableAdmin
        data={pageMasterData?.items || []}
        columns={columns}
        isLoading={isLoading}
        sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
        pageCount={pageMasterData?.totalPages || 0}
        onSortingChange={(newSorting) => {
          if (newSorting.length) {
            setSortBy(newSorting[0].id);
            setSortOrder(newSorting[0].desc ? "desc" : "asc");
          }
        }}
        pagination={{
          pageSize: pageSize, // use internal state
          pageIndex: page, // use internal state (0-indexed)
          pageCount: pageMasterData?.totalPages || 1,
          hasNextPage: pageMasterData?.hasNextPage || false,
          hasPreviousPage: pageMasterData?.hasPreviousPage || false,
        }}
        onPageSizeChange={handlePageSizeChange}
        onPageIndexChange={handlePageChange}
        tableHeight={null}
      />
    </>
  );
};

export default PageMaster;
