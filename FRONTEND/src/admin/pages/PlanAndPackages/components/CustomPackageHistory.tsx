import { useFilter } from "@/admin/hooks/useFilter";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import LoginDialog from "@/admin/shared/LoginDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ICustomizedPackageHistory } from "@/models/adminModels/ICustomizedPackage";
import { QueryParams } from "@/models/adminModels/queryparams";
import { getCustomizedPackagesHistory } from "@/services/admin/customizedpackage/customized-package-service";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ArrowLeft, ArrowUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const CustomPackageHistory = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [filterValue, setFilterValue] = useState<string>("");
  const [isTempLogin, setTempLogin] = useState<boolean>(false);

  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);

  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("createDate");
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

  const { data, isLoading, error } = useQuery({
    queryKey: ["customizedPackagesHistory", { queryParams }],
    queryFn: () => getCustomizedPackagesHistory(queryParams),
    staleTime: 5000,
    // enabled: queryParams.searchTerm === "",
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

  // const handleCheckAll = (value, table) => {
  //   setCheckedRows((prevCheckedRows) => {
  //     const updatedCheckedRows = new Map(prevCheckedRows);

  //     if (value) {
  //       // Add all rows from the current page using companyEmail as the key
  //       table.getRowModel().rows.forEach((row) => {
  //         updatedCheckedRows.set(row.original.appUserId, {
  //           companyName: row.original.companyName,
  //           companyEmail: row.original.companyEmail,
  //           appUserId: row.original.appUserId,
  //         });
  //       });
  //     } else {
  //       // Remove all rows from the current page
  //       table.getRowModel().rows.forEach((row) => {
  //         updatedCheckedRows.delete(row.original.appUserId);
  //       });
  //     }

  //     return updatedCheckedRows; // Persist selected rows across pages
  //   });
  // };

  // const handleCheckSingle = (value, row) => {
  //   setCheckedRows((prevCheckedRows) => {
  //     const updatedCheckedRows = new Map(prevCheckedRows);

  //     if (value) {
  //       updatedCheckedRows.set(row.original.appUserId, {
  //         companyName: row.original.companyName,
  //         companyEmail: row.original.companyEmail, // Attach appUserId
  //         appUserId: row.original.appUserId, // Attach appUserId
  //       });
  //     } else {
  //       updatedCheckedRows.delete(row.original.appUserId);
  //     }

  //     return updatedCheckedRows;
  //   });
  // };

  const columns: ColumnDef<ICustomizedPackageHistory[], unknown>[] = [
    // {
    //   id: "checkbox",
    //   header: ({ table }) => (
    //     <Checkbox
    //       checked={table
    //         .getRowModel()
    //         .rows.every((row) =>
    //           checkedRows.has(row.original.customizedPackageId)
    //         )}
    //       onCheckedChange={(value) => handleCheckAll(value, table)}
    //     />
    //   ),
    //   cell: ({ row }) => (
    //     <Checkbox
    //       checked={checkedRows.has(row.original.customizedPackageId)}
    //       onCheckedChange={(value) => handleCheckSingle(value, row)}
    //     />
    //   ),
    // },

    {
      accessorKey: "customizedPackageHistoryId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("customizedPackageHistoryId");
            setSortOrder(newSortOrder);
          }}
        >
          ID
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
            setSortBy("createDate");
            setSortOrder(newSortOrder);
          }}
        >
          Date Created
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const formattedDate = row.original.createDate;
        return format(formattedDate, "MM/dd/yyyy hh:mm a");
      },
    },
    {
      accessorKey: "createId",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createDate");
            setSortOrder(newSortOrder);
          }}
        >
          Created By
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "clientName",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("companyName");
            setSortOrder(newSortOrder);
          }}
        >
          Company Name
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "membership",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("membership");
            setSortOrder(newSortOrder);
          }}
        >
          Membership
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "jobAdCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("jobAdCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Job
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "scoutEmailCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("scoutEmailCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Scout
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "bannerAdCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("bannerAdCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Banner
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "videoAdCredits",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("videoAdCredits");
            setSortOrder(newSortOrder);
          }}
        >
          Video
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "amountWithVat",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("amountWithVat");
            setSortOrder(newSortOrder);
          }}
        >
          Amount incl. VAT
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "type",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("amountWithVat");
            setSortOrder(newSortOrder);
          }}
        >
          Action
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
    },
  ];
  const navigate = useNavigate();
  useEffect(() => {
    const tempToken = localStorage.getItem("tempToken");

    if (tempToken && !isTempLogin) {
      setTempLogin(true);
    } else if (!tempToken && isTempLogin) {
      setTempLogin(false);
      setIsOpen(true);
    }
  }, []);
  return (
    <div>
      <div className="flex justify-between items-start p-1">
        <div className="flex gap-2 items-center">
          <Button
            variant="ghost"
            onClick={() =>
              navigate("/admin/plan-and-packages/customized-packages")
            }
          >
            <ArrowLeft size={20} />
          </Button>
          <h2 className="text-xl font-bold">Package Price Master History</h2>
        </div>
      </div>
      <div className="flex justify-end items-end mb-4">
        <div className="flex items-center gap-3">
          <Input
            placeholder="Filter Companies..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleFilter(filterValue);
              }
            }}
          />
          <Button
            onClick={(e) => {
              e.preventDefault();
              handleFilter(filterValue);
            }}
          >
            <MagnifyingGlassIcon />
          </Button>
        </div>
      </div>
      <DataTableAdmin
        data={data?.items || []}
        columns={columns}
        isLoading={isLoading}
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
        tableHeight={null}
      />
      <LoginDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Try logging in again"
      />
    </div>
  );
};
export default CustomPackageHistory;
