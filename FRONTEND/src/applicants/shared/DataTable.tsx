"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  ApplicantAppliedJobTable,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from "@radix-ui/react-icons";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { IAppliedJobQueryParams } from "@/models/applicantModels/queryModels/IAppliedJobQueryModel";
import { Dispatch, SetStateAction } from "react";
import { Separator } from "@/components/ui/separator";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  queryParams: IAppliedJobQueryParams;
  // setQueryParams: Dispatch<SetStateAction<IAppliedJobQueryParams>>;
  totalPages: number;
  mPageIndex: number;
  mPageSize: number;
  totalItems: number;
  handlePageSizeChange: (pageSize: number) => void;
  handlePageSizeIndex: (pageIndex: number) => void;
}

export default function DataTable<TData, TValue>({
  columns,
  data,
  totalItems,
  // queryParams,
  totalPages,
  mPageSize,
  mPageIndex,
  handlePageSizeIndex,
  handlePageSizeChange,
  // setQueryParams,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: totalPages,
    state: {
      pagination: {
        pageIndex: mPageIndex,
        pageSize: mPageSize,
      },
    },
  });

  return (
    <>
      <ScrollArea
        viewportRef={null}
        className="h-[calc(100vh-240px)] rounded-md border mb-5"
      >
        <ApplicantAppliedJobTable>
          <TableHeader className="sticky top-0 bg-background ring-1 ring-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="font-medium py-4 w-40">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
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
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </ApplicantAppliedJobTable>
      </ScrollArea>
      {/* Pagination Controls */}
      <div className="w-full items-center px-2 mt-3">
        <div className="flex justify-between items-center space-x-6 lg:space-x-8">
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
            {totalItems && totalItems > 0 && (
              <span>
                <p className="text-sm text-primary font-semibold">
                  # of Jobs: {totalItems}
                </p>
              </span>
            )}
          </div>

          {/* Handle Page Index Change*/}
          <div className="flex items-center gap-4">
            <div className="flex w-[100px] items-center justify-center text-xs font-medium ">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex hover:text-primary hover:border-primary"
                onClick={() => handlePageSizeIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0 hover:text-primary hover:border-primary"
                onClick={() => {
                  handlePageSizeIndex(
                    table.getState().pagination.pageIndex - 1,
                  );
                }}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0 hover:text-primary hover:border-primary"
                onClick={() => {
                  handlePageSizeIndex(
                    table.getState().pagination.pageIndex + 1,
                  );
                }}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex hover:text-primary hover:border-primary"
                onClick={() => handlePageSizeIndex(table.getPageCount() - 1)}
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
}
