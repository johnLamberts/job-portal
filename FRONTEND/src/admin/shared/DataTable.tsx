import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  RowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from "@radix-ui/react-icons";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  isLoading: boolean;
  onSortingChange: (sorting: any) => void;
  sorting: any;
  pageCount: number;
  onPaginationChange: (updater: any) => void;
  tableHeight: string | null;
}

const DataTable = <T,>({
  data,
  columns,
  isLoading,
  onSortingChange,
  sorting: propSorting,
  pageCount,
  onPaginationChange,
  tableHeight,
}: DataTableProps<T>) => {
  const [sorting, setSorting] = React.useState<SortingState>(propSorting);
  const [rowSelection, setRowSelection] = React.useState({});
  React.useEffect(() => {
    if (propSorting !== sorting) {
      setSorting(propSorting);
    }
  }, [propSorting]);

  const table = useReactTable<T>({
    data,
    columns,
    onSortingChange: (newSorting) => {
      setSorting(newSorting);
      onSortingChange(newSorting);
    },
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,

    state: {
      sorting,
      rowSelection,
    },
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount,
  });

  // Update Pagination state when the page size changes
  const handlePageSizeChange = (value: number) => {
    // table.setPageSize(value);
    onPaginationChange(value);
  };

  // Update Pagination state when the page index changes
  const handlePageIndexChange = (newPageIndex: number) => {
    table.setPageIndex(newPageIndex);
    onPaginationChange({
      ...table.getState().pagination,
      pageIndex: newPageIndex,
    });
  };

  return (
    <>
      <ScrollArea
        className={`${
          tableHeight != null ? tableHeight : "h-[calc(100vh-230px)]"
        } rounded border border-border`}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: columns.length }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                  {Array.from({ length: columns.length }).map((_, idx) => (
                    <TableCell key={idx} className="py-2 text-base">
                      <Skeleton className="h-6 w-full bg-slate-300" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="border-border"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2 text-base">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  {data.length === 0 && !isLoading ? <p>No results.</p> : null}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </ScrollArea>

      {/* Pagination Controls */}
      <div className="w-full items-center px-2 mt-3">
        <div className="flex justify-between items-center space-x-6 lg:space-x-8">
          <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>

            {/* Update Page Size */}
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                handlePageSizeChange(Number(value));
                // table.setPageSize(Number(value));
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue
                  placeholder={table.getState().pagination.pageSize}
                />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Handle Page Index Change*/}
          <div className="flex items-center gap-4">
            <div className="flex w-[100px] items-center justify-center text-xs font-medium">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex hover:text-primary hover:border-primary"
                onClick={() => handlePageIndexChange(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0 hover:text-primary hover:border-primary"
                onClick={() =>
                  handlePageIndexChange(
                    table.getState().pagination.pageIndex - 1
                  )
                }
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0 hover:text-primary hover:border-primary"
                onClick={() =>
                  handlePageIndexChange(
                    table.getState().pagination.pageIndex + 1
                  )
                }
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex hover:text-primary hover:border-primary"
                onClick={() => handlePageIndexChange(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to last page</span>
                <DoubleArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DataTable;
