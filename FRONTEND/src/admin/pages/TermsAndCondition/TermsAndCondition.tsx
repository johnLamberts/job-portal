import { Button } from "@/components/ui/button";
import { ArrowUpDown, Eye, Pencil, Plus, Search, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import AddTermsAndConditionsDialog from "./components/AddTermsAndConditionsDialog";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { ITermsAndConditions } from "@/models/adminModels/ITermsAndConditions";
import { useQuery } from "@tanstack/react-query";
import { getTermsAndConditions } from "@/services/admin/termsandconditions/termsandcondition-service";
import ViewTermsAndConditionsDialog from "./components/ViewTermsAndConditionsDialog";
import UpdateTermsAndConditionsDialog from "./components/UpdateTermsAndConditionsDialog";
import DeleteTermsAndConditionsDialog from "./components/DeleteTermsAndConditionsDialog";
import { QueryParams } from "@/models/adminModels/queryparams";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { useFilter } from "@/admin/hooks/useFilter";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
type Props = {};

const TermsAndCondition = (props: Props) => {
  const [filterValue, setFilterValue] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isViewOpen, setIsViewOpen] = useState<boolean>(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState<boolean>(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const [deleteRow, setDeleteRow] = useState<number>(0);
  const [updateRow, setUpdateRow] = useState<number>(0);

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
  const { data, isLoading } = useQuery({
    queryKey: ["TermsAndConditionsData", queryParams],
    queryFn: () => getTermsAndConditions(queryParams),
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
  const columns: ColumnDef<ITermsAndConditions>[] = [
    {
      id: "no",
      header: "No.",
      cell: ({ row }) => page * pageSize + (row.index + 1),
    },
    {
      accessorKey: "language",
      header: "Language",
    },
    {
      accessorKey: "title",
      header: "Title",
    },
    {
      accessorKey: "type",
      header: "Type",
    },
    {
      accessorKey: "pageModule",
      header: "Module",
    },
    {
      accessorKey: "createdDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("CreatedDate");
            setSortOrder(newSortOrder);
          }}
        >
          Create Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const createdDate = row.original.createdDate;
        return format(createdDate, "MMMM dd, yyyy");
      },
    },
    {
      accessorKey: "createdId",
      header: "Create ID",
    },
    {
      accessorKey: "updatedDate",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("UpdatedDate");
            setSortOrder(newSortOrder);
          }}
        >
          Update Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const updatedDate = row.original.updatedDate;
        return updatedDate ? format(updatedDate, "MMMM dd, yyyy") : "";
      },
    },
    {
      accessorKey: "updatedId",
      header: "Update ID",
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const rowId = row.original.id;
        return (
          <div className="flex flex-1 space-x-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={() => handleViewDialog(rowId)}
                  >
                    <Eye />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Terms and Condition</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger>
                  <Button onClick={() => handleUpdateDialog(rowId)}>
                    <Pencil />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger>
                  {" "}
                  <Button
                    variant="destructive"
                    onClick={() => handleDeleteDialog(rowId)}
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
  const handleViewDialog = (id: number) => {
    setSelectedRow(id);
    setIsViewOpen(true);
  };
  const handleUpdateDialog = (id: number) => {
    setUpdateRow(id);
    setIsUpdateOpen(true);
  };
  const handleDeleteDialog = (id: number) => {
    setDeleteRow(id);
    setIsDeleteOpen(true);
  };
  return (
    <>
      <div className="space-y-4">
        <h3 className="text-xl font-semibold ">Terms and Conditions</h3>

        <div className="flex justify-between items-center mb-4 ">
          <div>
            <Button variant="default" onClick={() => setIsOpen(true)}>
              <Plus size={20} className="" /> Add Terms and Conditions
            </Button>
          </div>
          <div className="flex items-center space-x-2">
            <Input
              type="text"
              placeholder="Search by keywords..."
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleFilter(filterValue);
                }
              }}
              className="ml-4 w-64"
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
          {/* <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}><Edit size={18} className=''/></Button> */}
        </div>

        <AddTermsAndConditionsDialog
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          existingTerms={data?.items}
        />
        <ViewTermsAndConditionsDialog
          isOpen={isViewOpen}
          onOpenChange={setIsViewOpen}
          id={selectedRow}
        />
        <UpdateTermsAndConditionsDialog
          isOpen={isUpdateOpen}
          onOpenChange={setIsUpdateOpen}
          updateId={updateRow}
        />
        <DeleteTermsAndConditionsDialog
          isOpen={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          deleteId={deleteRow}
        />
        {/* <EditDialog isOpen={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}/> */}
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
      </div>
    </>
  );
};

export default TermsAndCondition;
