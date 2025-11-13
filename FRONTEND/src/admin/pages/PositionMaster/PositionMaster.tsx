import { Input } from "@/components/ui/input";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Search, Trash, UserRoundPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpDown } from "lucide-react";
import { Position } from "@/models/adminModels/positionmaster";
import {
  deletePosition,
  getPositionMasterTable,
} from "@/services/admin/positionmaster/positionmaster-service";
import CreatePositionDialog from "./components/CreatePositionDialog";
import { Label } from "@/components/ui/label";
import UpdatePositionDialog from "./components/UpdatePositionDialog";
import { formatDate } from "@/helpers/dateFormatter";
import { toast } from "sonner";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { useFilter } from "@/admin/hooks/useFilter";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { QueryParams } from "@/models/adminModels/queryparams";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";

type Props = {};

const PositionMaster = (props: Props) => {
  const [isCreatePositionDialogOpen, setIsCreatePositionDialogOpen] =
    useState(false);
  const [isUpdatePositionDialogOpen, setIsUpdatePositionDialogOpen] =
    useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filterValue, setFilterValue] = useState<string>("");
  const [triggerQuery, setTriggerQuery] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("CreatedDate", "desc");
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
    queryKey: ["positionData", queryParams],
    queryFn: () => getPositionMasterTable(queryParams),
    staleTime: 5000,
    // enabled: searchTerm == "", // Ensure this is set to trigger when query should run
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

  useEffect(() => {
    if (filterValue === "") {
      handleFilter("");
    }
  }, [filterValue]);
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: deletePosition,
    onMutate: () => {
      toast.loading("Deleting position...", { id: "delete-position" });
    },
    onSuccess: (success: any) => {
      toast.success(success.message);
      toast.dismiss("delete-position");
      queryClient.invalidateQueries({ queryKey: ["positionData"] });
      queryClient.refetchQueries({ queryKey: ["positionData"] });
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const handleDialogOpen = (positionId: string) => {
    setSelectedId(positionId);
    console.log(positionId);
    setIsUpdatePositionDialogOpen(true);
  };
  // const handleDeleteButtonClick = (positionId: string) => {
  //   console.log(positionId);
  //   setisDeleteDialogOpen(false);
  //   deleteMutation.mutate(positionId);
  // };
  const handleDeleteButtonClick = async (positionId: string) => {
    const isConfirmed = await confirmSubmission();
    console.log("isConfirmed", positionId, isConfirmed);
    if (isConfirmed) {
      deleteMutation.mutate(positionId);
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

  const columns: ColumnDef<Position, unknown>[] = [
    {
      accessorKey: "positionId",
      header: ({ column }) => (
        <Label
          //variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("PositionID");
            setSortOrder(newSortOrder);
          }}
          className="inline-block font-bold cursor-pointer"
        >
          Position Id
          <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
        </Label>
      ),
    },
    {
      accessorKey: "position",
      header: ({ column }) => (
        <Label
          //variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Position");
            setSortOrder(newSortOrder);
          }}
          className="inline-block font-bold cursor-pointer"
        >
          Position
          <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
        </Label>
      ),
    },
    // {
    //   accessorKey: "status",
    //   header: ({ column }) => (
    //
    //       <Label
    //         //variant="ghost"
    //         onClick={() => {
    //           const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
    //           setSortBy("status");
    //           setSortOrder(newSortOrder);
    //         }}
    //         className="inline-block font-bold cursor-pointer"
    //       >
    //         Status
    //         <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
    //       </Label>
    //     </div>
    //   ),
    // },
    {
      accessorKey: "createId",
      header: ({ column }) => (
        <Label
          //variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createdID");
            setSortOrder(newSortOrder);
          }}
          className="inline-block font-bold cursor-pointer"
        >
          Created By
          <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
        </Label>
      ),
    },
    {
      accessorKey: "createdDate",
      header: ({ column }) => (
        <Label
          //variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createdDate");
            setSortOrder(newSortOrder);
          }}
          className="inline-block font-bold cursor-pointer"
        >
          Created Date
          <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
        </Label>
      ),
      cell: ({ row }) => {
        const positionRow = row.original;
        return formatDate(positionRow.createdDate);
      },
    },
    {
      accessorKey: "updateId",
      header: ({ column }) => (
        <Label
          //variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("updatedID");
            setSortOrder(newSortOrder);
          }}
          className="inline-block font-bold cursor-pointer"
        >
          Updated By
          <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
        </Label>
      ),
    },
    {
      accessorKey: "updateDate",
      header: ({ column }) => (
        <Label
          //variant="ghost"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("updatedDate");
            setSortOrder(newSortOrder);
          }}
          className="inline-block font-bold cursor-pointer"
        >
          Update Date
          <ArrowUpDown className="ml-2 h-4 w-4 inline-block" />
        </Label>
      ),
      cell: ({ row }) => {
        const positionRow = row.original;
        return formatDate(positionRow.updateDate);
      },
    },
    {
      id: "actions",
      header: () => (
        <div className="flex justify-center">
          <div className="font-bold">Action</div>
        </div>
      ),
      cell: ({ row }) => {
        const positionRow = row.original;
        const positionId = positionRow.positionId;
        return (
          <div className="flex justify-center items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    onClick={() => handleDialogOpen(positionRow.positionId)}
                  >
                    <Edit />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Edit</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    onClick={(e) => {
                      handleDeleteButtonClick(positionRow.positionId);
                    }}
                  >
                    <Trash />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Delete</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];

  // // Handle pagination change and refetch the data
  // const handlePageChange = (newPage: number) => {
  //   setPage(newPage);
  //   refetch(); // Refetch when page changes
  // };
  // const handlePageSizeChange = (newSize: number) => {
  //   setPageSize(newSize);
  //   refetch(); // Refetch when page size changes
  // };

  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold">Position Master</h2>
      </div>

      <div className="flex justify-between mb-4 items-center">
        <Button
          variant="default"
          disabled={isLoading}
          onClick={() => setIsCreatePositionDialogOpen(true)}
        >
          <UserRoundPlus size={20} className="mr-2" />
          Add Position
        </Button>

        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Filter position..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter(filterValue);
              }
            }}
            className="w-[300px] rounded text-primary"
          />
          <Button
            onClick={(e) => {
              e.preventDefault();
              handleFilter(filterValue);
            }}
          >
            <Search size={20} />
          </Button>
        </div>
      </div>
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

      <CreatePositionDialog
        isOpen={isCreatePositionDialogOpen}
        onOpenChange={setIsCreatePositionDialogOpen}
      />
      <UpdatePositionDialog
        isOpen={isUpdatePositionDialogOpen}
        onOpenChange={setIsUpdatePositionDialogOpen}
        positionToUpdate={selectedId}
      />

      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description={`Are you sure you want to delete this position?`}
        />
      )}
    </>
  );
};

export default PositionMaster;
