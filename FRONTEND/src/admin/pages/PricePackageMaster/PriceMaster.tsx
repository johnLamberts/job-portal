import React from "react";
import DataTable from "@/admin/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { PlusCircle, Search } from "lucide-react";
import { useState } from "react";

import { SharedAlertDialog } from "@/admin/shared/DeleteAlertDialog";
import { TypeListModel } from "@/models/adminModels/typelist";
import { deleteTypeList, getTypeListTable } from "@/services/admin/typelist/typelist-service";


type Props = {};

const PriceMaster = (props: Props) => {
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [sortBy, setSortBy] = useState<string>("positionId");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["typeListData", page, pageSize, sortBy, sortOrder, searchTerm],
    queryFn: () =>
    getPriceMasterTable({
        page: page,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm,
      }),
    staleTime: 5000,
  });
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteTypeList(id),
    onSuccess: () => {
      console.log("success")
      queryClient.invalidateQueries({ queryKey: ['pageData'] });
    },
  })

  const handleDialogOpen = (id: number) => {
    setSelectedId(id);
    setIsUpdateDialogOpen(true);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    refetch();
  };

  const handleButtonClick = () => {
    if (searchTerm.trim()) {
      refetch();
    } else {
      alert("Please enter a search query.");
    }
  };

  const handleDeleteButtonClick = (typeListId: number) => {
    console.log(`Delete page with ID: ${typeListId}`);
    deleteMutation.mutate(typeListId)
  };

  const columns: ColumnDef<TypeListModel, unknown>[] = [
    {
      accessorKey: "id",
      header: "Type List Id",
    },
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "isActive",
      header: "Is Active",
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const type = row.original;
          const id = type.id;  
          // State for managing the delete dialog visibility
          
      
          return isLoading ? (
            <Skeleton className="h-6 w-24" />
          ) : (
            <div className="flex gap-2 ">
              {/* Update Button */}
              <Button size="sm" onClick={() => id !== undefined && handleDialogOpen(id)}>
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
            </div>
          );
        },
      }
  ];


  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold">Price & Package Master</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <Button variant="default" disabled={isLoading} onClick={() => setIsCreateDialogOpen(true)}>
          <PlusCircle size={20}/>
          Add Type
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

        {/* <CreatePriceDialog
            isOpen={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
        />

        <UpdatePriceDialog
            isOpen={isUpdateDialogOpen}
            onOpenChange={setIsUpdateDialogOpen}
            id={selectedId}
        /> */}

    <DataTable
        data={data?.items || []}
        columns={columns}
        isLoading={isLoading}
        tableHeight="h-[calc(100vh-280px)]"
        pageCount={data?.totalPages || 0}
        onPaginationChange={handlePageChange} onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
        } } sorting={undefined}      
    />

    
</>
  );
};

export default PriceMaster;
