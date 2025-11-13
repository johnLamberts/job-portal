import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { ArrowUpDown, PlusCircle, Search } from "lucide-react";
import { useState } from "react";

import { SharedAlertDialog } from "@/admin/shared/DeleteAlertDialog";
import { TypeListModel } from "@/models/adminModels/typelist";
import {
  deleteTypeList,
  getTypeListTable,
} from "@/services/admin/typelist/typelist-service";
import CreateTypeListDialog from "./components/CreateTypeListDialog";
import UpdateTypeListDialog from "./components/UpdateTypeListDialog";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { QueryParams } from "@/models/adminModels/queryparams";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { Label } from "@/components/ui/label";

type Props = {};

const TypeList = (props: Props) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort();
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page + 1,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
  });
  const {
    data: typeListData,
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["typeListData", queryParams],
    queryFn: () => getTypeListTable(queryParams),
    staleTime: 5000,
  });
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteTypeList(id),
    onSuccess: () => {
      console.log("success");
      queryClient.invalidateQueries({ queryKey: ["pageData"] });
    },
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
  const handleDialogOpen = (id: number) => {
    setSelectedId(id);
    setIsUpdateDialogOpen(true);
  };
  const handleFilter = () => {
    setSearchTerm(filterValue);
    setTrigger(true);
  };
  const handleDeleteButtonClick = (typeListId: number) => {
    console.log(`Delete page with ID: ${typeListId}`);
    deleteMutation.mutate(typeListId);
  };

  const columns: ColumnDef<TypeListModel, unknown>[] = [
    {
      accessorKey: "id",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Id");
            setSortOrder(newSortOrder);
          }}
        >
          TypeList Id
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Name");
            setSortOrder(newSortOrder);
          }}
        >
          Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "isActive",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("IsActive");
            setSortOrder(newSortOrder);
          }}
        >
          Status
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const status = row.original.isActive;
        return <span>{status ? "Active" : "Inactive"}</span>;
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const type = row.original;
        const id = type.id;
        // State for managing the delete dialog visibility

        <div className="flex gap-2">
          {/* Update Button */}
          <Button
            variant="default"
            onClick={() => id !== undefined && handleDialogOpen(id)}
          >
            Update
          </Button>

          {/* Delete Confirmation Dialog */}
          <SharedAlertDialog
            isOpen={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            title="Delete Type"
            description="Are you sure you want to delete this type?"
            onAction={() => id !== undefined && handleDeleteButtonClick(id)} // Use correct ID from row data
          />
        </div>;
      },
    },
  ];

  return (
    <>
      <div className="flex justify-between items-start mb-2">
        <h2 className="text-xl font-semibold">Type List</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <Button
          variant="default"
          disabled={isLoading}
          onClick={() => setIsCreateDialogOpen(true)}
        >
          <PlusCircle size={20} />
          Add Type
        </Button>

        <div className="flex gap-2">
          <Input
            placeholder="Filter page name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-[300px] rounded text-primary"
          />
          <Button
            disabled={isLoading}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter();
              }
            }}
          >
            Search <Search />
          </Button>
        </div>
      </div>

      <CreateTypeListDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />

      <UpdateTypeListDialog
        isOpen={isUpdateDialogOpen}
        onOpenChange={setIsUpdateDialogOpen}
        id={selectedId}
      />

      {/* <DataTable
        data={data?.items || []}
        columns={columns}
        isLoading={isLoading}
        tableHeight="h-[calc(100vh-280px)]"
        pageCount={data?.totalPages || 0}
        onPaginationChange={handlePageChange} onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
        } } sorting={undefined}      
    /> */}

      <DataTableAdmin
        data={typeListData?.items || []}
        columns={columns}
        isLoading={isLoading}
        onSortingChange={function (sorting: any): void {
          throw new Error("Function not implemented.");
        }}
        sorting={undefined}
        pagination={{
          pageSize: pageSize || 1,
          pageIndex: page || 1,
          pageCount: typeListData?.totalPages || 1,
          hasNextPage: typeListData?.hasNextPage || false,
          hasPreviousPage: typeListData?.hasPreviousPage || false,
        }}
        pageCount={0}
        onPageSizeChange={handlePageSizeChange}
        onPageIndexChange={handlePageChange}
        tableHeight={null}
      />
    </>
  );
};

export default TypeList;
