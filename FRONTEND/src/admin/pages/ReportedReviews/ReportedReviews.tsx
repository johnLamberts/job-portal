import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ColumnDef } from "@tanstack/react-table";

import ReportedReviewsDialog from "./components/ReportedReviewsDialog";
import {
  IClientInformation,
  ISearchReportedReviews,
} from "@/models/adminModels/IReportedReviews";
import {
  getAllClients,
  getPendingReviewsCount,
} from "@/services/admin/reportedreviews/reportedreviews-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { useFilter } from "@/admin/hooks/useFilter";
import { QueryParams } from "@/models/adminModels/queryparams";
import { format } from "date-fns";
import SearchReportedReviews from "./components/SearchReportedReviews";
import { Skeleton } from "@/components/ui/skeleton";

const ReportedReviews = () => {
  const [isDialogOpen, setDialogOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const [selectedCompany, setSelectedCompany] = useState<string>("");
  const [filters, setFilters] = useState<ISearchReportedReviews>({});
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("DateReported", "desc");
  const { searchTerm, triggerFilter, handleFilter } = useFilter();
  // Initialize query parameters using hook values.
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    reportedReviewsSearch: {
      companyName: undefined,
      rating: undefined,
      dateFrom: undefined,
      dateTo: undefined,
      reasonForReporting: undefined,
    },
  });
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["ReportedReviewsData", queryParams],
    queryFn: () => getAllClients(queryParams),
    staleTime: 5000,
  });
  const pendingReviewsQuery = useQuery({
    queryKey: ["PendingReviewsCount"],
    queryFn: () => getPendingReviewsCount(),
  });
  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  console.log(data, "Reported Reviews");
  const columns: ColumnDef<IClientInformation>[] = [
    // {
    //   id: "clientId",
    //   header: ({ table }) => (
    //     <Checkbox
    //       checked={
    //         table.getIsAllPageRowsSelected() ||
    //         (table.getIsSomePageRowsSelected() && "indeterminate")
    //       }
    //       onCheckedChange={(value) => {
    //         table.toggleAllPageRowsSelected(!!value);
    //         setCheckedRows(
    //           value
    //             ? table
    //                 .getRowModel()
    //                 .rows.map((row) => row.original.companyEmail)
    //             : []
    //         );
    //       }}
    //     />
    //   ),
    //   cell: ({ row }) => (
    //     <Checkbox
    //       checked={row.getIsSelected()}
    //       onCheckedChange={(value) => {
    //         row.toggleSelected(!!value);
    //         setCheckedRows((prevCheckedRows) =>
    //           value
    //             ? [...prevCheckedRows, row.original.companyEmail]
    //             : prevCheckedRows.filter(
    //                 (email) => email !== row.original.companyEmail
    //               )
    //         );
    //       }}
    //     />
    //   ),
    // },
    {
      accessorKey: "dateReported",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("DateReported");
            setSortOrder(newSortOrder);
          }}
        >
          Date Reported
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = row.original.dateReported;
        if (!date) return "";

        return format(new Date(date), "MMMM dd, yyyy");
      },
    },
    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("CompanyName");
            setSortOrder(newSortOrder);
          }}
        >
          Company Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "rating",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("rating");
            setSortOrder(newSortOrder);
          }}
        >
          Stars
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const starRating = row.original.rating;

        switch (starRating) {
          case 1:
            return <span>⭐</span>;
          case 2:
            return <span>⭐⭐</span>;
          case 3:
            return <span>⭐⭐⭐</span>;
          case 4:
            return <span>⭐⭐⭐⭐</span>;
          case 5:
            return <span>⭐⭐⭐⭐⭐</span>;
          default:
            return "";
        }
      },
    },
    {
      accessorKey: "reviewerName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("ReviewerName"); // Applicant Name
            setSortOrder(newSortOrder);
          }}
        >
          Reviewer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "nationality",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Nationality");
            setSortOrder(newSortOrder);
          }}
        >
          Nationality
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "reasonForReporting",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Reason");
            setSortOrder(newSortOrder);
          }}
        >
          Reason For Reporting
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const reason = row.original.reasonForReporting;
        return (
          <p className="text-red-500 font-semibold truncate max-w-[500px] overflow-hidden whitespace-nowrap">
            {reason || ""}
          </p>
        );
      },
    },
    {
      accessorKey: "reviewStatus",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold flex items-center gap-1"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("IsReported");
            setSortOrder(newSortOrder);
          }}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const status = row.original.reviewStatus;

        return status === "Reviewed" ? (
          <div className="w-[90px] text-center text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800 border border-blue-400">
            Reviewed
          </div>
        ) : (
          <div className="w-[90px] text-center text-xs font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800 border border-yellow-400">
            Pending
          </div>
        );
      },
    },
    {
      header: "Action",
      cell: ({ row }) => {
        const rowData = row.original;
        return (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setDialogOpen(true);
              setSelectedRow(rowData.reviewId);
              setSelectedCompany(rowData.companyName);
            }}
          >
            View
          </Button>
        );
      },
    },
  ];
  const handleSearchChange = (filters: ISearchReportedReviews) => {
    console.log("filters", filters);
    setFilters(filters);
    setQueryParams((prev) => ({
      ...prev,
      page: 1,
      reportedReviewsSearch: filters,
    }));
  };
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Reported Reviews</h2>
      <div className="flex flex-col gap-2">
        <div className="flex flex-row justify-between gap-4">
          {/* Card */}
          <div>
            <Card className="w-[200px]">
              <CardHeader className="p-2">
                <CardTitle className="text-center text-lg">
                  Pending for Review
                </CardTitle>
              </CardHeader>
              <CardContent className="p-2">
                {pendingReviewsQuery.isLoading ? (
                  <Skeleton className="h-8 w-16 mx-auto" />
                ) : (
                  <h2 className="text-2xl font-bold text-center text-primary">
                    {pendingReviewsQuery.data.data.pendingCount}
                  </h2>
                )}
              </CardContent>
            </Card>
          </div>
          {/* Search input and button */}
          <SearchReportedReviews onSearchChange={handleSearchChange} />
        </div>
        <div className="admin-table-wrapper">
          <div className="admin-table">
            <DataTableAdmin
              data={data?.items || []}
              columns={columns}
              isLoading={false}
              onSortingChange={(newSorting) => {
                if (newSorting.length) {
                  setSortBy(newSorting[0].id);
                  setSortOrder(newSorting[0].desc ? "desc" : "asc");
                }
              }}
              sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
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
              tableHeight={"h-[59vh]"}
            />
          </div>
        </div>

        <ReportedReviewsDialog
          isOpen={isDialogOpen}
          onClose={setDialogOpen}
          reviewId={selectedRow}
          companyName={selectedCompany}
        />
      </div>
    </div>
  );
};

export default ReportedReviews;
