import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowUpDown, Filter } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { _adminSinglePurchase } from "@/services/admin/SinglePurchase/SinglePurchaseService";
import {
  ISinglePurchaseHistoryQueryParams,
  ISinglePurchaseHistoryResponse,
} from "@/models/adminModels/ISinglePurchase";
import { useNavigate } from "react-router-dom";
import { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/client/shared/DataTable";
import moment from "moment";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AdvanceSearchSinglePurchaseDialog from "../components/AdvanceSearchSinglePurchaseDialog";

type Props = {};

const SinglePurchaseHistory = (props: Props) => {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState<string>("UpdatedDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isAdvanceSearchOpen, setIsAdvanceSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState<string>("");
  const [queryParams, setQueryParams] =
    useState<ISinglePurchaseHistoryQueryParams>({
      featureType: "",
      validityInMonths: "",
      featureCredits: 0,
      price: 0,
      vat: 0,
      contentModified: "",
      updatedBy: "",
      updatedDate: null,
      pageNumber: 1,
      pageSize: 10,
      sortBy: sortBy,
      sortOrder: sortOrder,
      searchTerm: searchValue,
    });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { data: data, refetch: refetchHistory } = useQuery({
    queryFn: async () => {
      // setIsLoading(true);
      const history = await _adminSinglePurchase.getSinglePurchaseHistory(
        queryParams
      );
      //setData(history.items);
      setIsLoading(false);
      return history;
    },
    queryKey: ["data", queryParams],
    refetchOnWindowFocus: false,
    enabled: false, // Disable automatic query execution
  });

  const { data: SinglePurchaseHistory } = useQuery({
    queryKey: ["SinglePurchaseHistoryData"],
    queryFn: () => _adminSinglePurchase.getsinglePurchaseHistoryForExcel(),
    staleTime: 5000,
  });

  useEffect(() => {
    refetchHistory();
  }, [queryParams]);

  const handleApplyFilters = (
    filters: Partial<ISinglePurchaseHistoryQueryParams>
  ) => {
    setQueryParams((prev) => ({
      ...prev,
      ...filters,
      pageNumber: 1, // Reset to first page when searching
    }));
  };

  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({
      ...queryParams,
      pageNumber: updatedPageIndex,
    });
  };

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({
      ...queryParams,
      pageSize: updatedPageSize,
    });
  };

  const handleSearchFeatureType = (value: string) => {
    // setData([]); // Clear the table data
    setQueryParams({
      ...queryParams,
      searchTerm: value,
      featureType: value,
      pageNumber: 1,
    });
  };

  const SinglePurchaseHistoryColumn: ColumnDef<ISinglePurchaseHistoryResponse>[] =
    [
      {
        accessorKey: "featureType",
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("FeatureType");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "FeatureType",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Feature Type
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
      },
      {
        accessorKey: "featureCredits",
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("FeatureCredits");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "FeatureCredits",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Feature Credits
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
      },
      {
        accessorKey: "validityInMonths",
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("ValidityInMonths");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "ValidityInMonths",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Validity In Months
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
      },
      {
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("Price");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "Price",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Price
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
        accessorKey: "price",
        cell: ({ row }) => {
          return <div>₱ {row.original.price.toLocaleString()}.00</div>;
        },
      },
      {
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("VAT");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "VAT",
                sortOrder: newSortOrder,
              }));
            }}
          >
            VAT
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
        accessorKey: "vat",
      },
      {
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("ContentModified");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "ContentModified",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Content Modified
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
        accessorKey: "contentModified",
      },
      {
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("UpdatedBy");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "UpdatedBy",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Updated By
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
        accessorKey: "updatedBy",
      },
      {
        header: () => (
          <Label
            className="text-nowrap cursor-pointer font-bold"
            onClick={() => {
              const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
              setSortBy("UpdatedDate");
              setSortOrder(newSortOrder);

              // Ensure queryParams is updated
              setQueryParams((prev) => ({
                ...prev,
                sortBy: "UpdatedDate",
                sortOrder: newSortOrder,
              }));
            }}
          >
            Updated Date
            <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
          </Label>
        ),
        accessorKey: "updatedDate",
        cell: ({ row }) => {
          return (
            <div>
              {moment(row.original.updatedDate).format("YYYY-MM-DD h:mm:ss a")}
            </div>
          );
        },
      },
    ];

  const exportToExcel = () => {
    let tableContent = `\uFEFF
            <table border="1">
                <tr>
                    <th>Feature Type</th>
                    <th>Feature Credits</th>
                    <th>Validity (Months)</th>
                    <th>Price</th>
                    <th>VAT</th>
                    <th>Content Modified</th>
                    <th>Updated By</th>
                    <th>Updated Date</th>
                </tr>`;

    SinglePurchaseHistory?.forEach((id) => {
      tableContent += `
                <tr>
                    <td>${id.featureType}</td>
                    <td>${id.featureCredits}</td>
                    <td>${id.validityInMonths}</td>
                    <td>₱ ${id.price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}</td>
                    <td>${id.vat}</td>
                    <td>${id.contentModified}</td>
                    <td>${id.updatedBy}</td>
                    <td>${new Date(id.updatedDate).toLocaleString()}</td>
                </tr>`;
    });

    tableContent += `</table>`;

    // Create a Blob with Excel MIME type
    const blob = new Blob([tableContent], { type: "application/vnd.ms-excel" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    const currentDate = new Date().toISOString().split("T")[0];
    link.download = `SinglePurchaseHistory_${currentDate}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  console.log(SinglePurchaseHistory, "DATTTTTTTTTTTTTTTTTTAAAAAAAAAAAAAAAAAA");
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center gap-x-2">
            <Button variant={"ghost"} onClick={() => navigate(-1)}>
              <ArrowLeft />
            </Button>
            <h2 className="text-xl font-semibold">Single Purchase History</h2>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center mb-2">
        <div>
          <Button variant="outline" onClick={exportToExcel}>
            Extract Data
          </Button>
        </div>
        <div className="flex justify-end items-center gap-x-2">
          <Button
            variant="outline"
            onClick={() => setIsAdvanceSearchOpen(true)}
          >
            Advance Search <Filter />
          </Button>
          <Input
            placeholder="Search feature type"
            className="max-w-[400px]"
            onChange={(e) => {
              const value = e.target.value;
              setSearchValue(value);

              if (value.trim() === "") {
                handleSearchFeatureType("");
              }
            }}
            onKeyUp={(e) => {
              if (e.key === "Enter") {
                handleSearchFeatureType(searchValue);
              }
            }}
          />
          <Button
            onClick={() => {
              handleSearchFeatureType(searchValue);
            }}
          >
            Search
          </Button>
        </div>
      </div>

      <DataTable
        columns={SinglePurchaseHistoryColumn || []}
        data={data?.items || []}
        isLoading={isLoading}
        tableHeight={"h-[calc(100vh-250px)]"}
        onSortingChange={() => {}}
        sorting={[]}
        pageCount={data?.totalPages ?? 0}
        onPageSizeChange={handlePageSizeChange}
        onPageIndexChange={handlePageIndexChange}
        pagination={{
          pageSize: data?.pageSize ?? 0,
          pageIndex: data?.pageNumber ?? 1,
          pageCount: data?.totalPages ?? 0,
          hasNextPage: data?.hasNextPage ?? false,
          hasPreviousPage: data?.hasPreviousPage ?? false,
        }}
      />

      <AdvanceSearchSinglePurchaseDialog
        isOpen={isAdvanceSearchOpen}
        onOpenChange={setIsAdvanceSearchOpen}
        onApplyFilters={handleApplyFilters}
      />
    </div>
  );
};

export default SinglePurchaseHistory;
function getsinglePurchaseHistoryForExcel(): any {
  throw new Error("Function not implemented.");
}
