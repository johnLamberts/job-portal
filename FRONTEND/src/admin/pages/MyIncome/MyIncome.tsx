import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IMyIncome } from "@/models/adminModels/IMyIncome";
import {
  getMyIncome,
  getMySummaryIncome,
} from "@/services/admin/MyIncome/MyIncome";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ArrowUpDown, SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";
import AdvanceSearchSheet, {
  IMyIncomeAdvanceSearch,
} from "./components/MyIncomeAdvanceSearch";
import { QueryParams } from "@/models/adminModels/queryparams";
import OrderDetailsDialog from "./components/OrderDetailsDialog";
import { Label } from "@/components/ui/label";

function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

const MyIncome = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string>("CreateDate");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [dateToDisplay, setdateToDisplay] = useState<string>("");
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}`;
  const [shouldFetch, setShouldFetch] = useState(false);
  const [trigger, setTrigger] = useState<boolean>(false);
  const [triggerQuery, setTriggerQuery] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] =
    useState<string>("");
  const [selectedclientId, setSelectedclientId] = useState<string>("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    myIncomeAdvanceSearch: {
      purchaseItem: [],
      feature: "",
      validity: "",
      status: "",
      companyName: "",
      transactionDateFrom: null,
      transactionDateTo: null,
      expirationDateFrom: null,
      expirationDateTo: null,
      paymentMethod: "",
      amountPaidFrom: 0,
      amountPaidTo: 0,
      discountSource: "",
      dateFrom: null,
      dateTo: null,
    },
  });

  const {
    data: MyIncome,
    isLoading: isLoadingRecords,
    refetch,
  } = useQuery({
    queryKey: ["MyIncome", queryParams],
    queryFn: () => getMyIncome(queryParams),
    staleTime: 5000,
    enabled: searchTerm === "",
  });

  const {
    data: MyIncomeSummary,
    isLoading: isLoadingMyIncomeSummary,
    refetch: refetchingSummary,
  } = useQuery({
    queryKey: ["MyIncomeSummary"], // include filters in cache key
    queryFn: () => getMySummaryIncome(dateFrom, dateTo),
    staleTime: 5000,
  });

  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));

    setTrigger(true);
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  useEffect(() => {
    setOnLoad(true);
  }, []);

  useEffect(() => {
    if (dateFrom.trim() !== "" && dateTo.trim() !== "") {
      setShouldFetch(true);
      refetchingSummary();
    } else {
      setShouldFetch(false);
    }
  }, [dateFrom, dateTo]);

  const handleButtonClick = () => {
    if (searchTerm.trim()) {
      setPage(1);
      setTriggerQuery(true);
      refetch();
    } else {
      setTriggerQuery(false);
    }
  };

  const handleAdvanceSearchClick = () => {
    setIsOpen(true);
  };
  console.log(selectedTransactionId, "Selected Purchase Type");
  const columns: ColumnDef<IMyIncome, unknown>[] = [
    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <Label className="w-[110px] text-center text-xs">Company Name</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[110px] text-center text-xs break-words overflow-visible text-wrap">
          {row.original.companyName}
        </div>
      ),
    },
    {
      accessorKey: "purchaseType",
      header: ({ column }) => (
        <Label className="w-[110px] text-center text-xs">Purchase Item</Label>
      ),
      cell: ({ row }) => (
        <div className="max-w-[145px] text-center text-xs">
          <Button
            variant="link"
            className="text-blue-500 whitespace-break-spaces break-words text-xs leading-snug" //
            size="sm"
            onClick={() => {
              setSelectedTransactionId(row.original.id);
              setSelectedclientId(row.original.clientId);
              setDialogOpen(true);
            }}
          >
            {row.original.purchaseType}
          </Button>
        </div>
      ),
    },
    {
      accessorKey: "validity",
      header: ({ column }) => (
        <Label className="w-[50px] text-center text-xs">Validity</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center">{row.original.validity}</div>
      ),
    },
    {
      accessorKey: "jobAds",
      header: ({ column }) => (
        <Label className="w-[30px] text-center text-xs">Job Ads</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[30px] text-center text-xs">
          {row.original.jobAds}
        </div>
      ),
    },
    {
      accessorKey: "scout",
      header: ({ column }) => (
        <Label className="w-[50px] text-center text-xs">Scout</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">{row.original.scout}</div>
      ),
    },
    {
      accessorKey: "banner",
      header: ({ column }) => (
        <Label className="w-[50px] text-center text-xs">Banner</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">
          {row.original.banner}
        </div>
      ),
    },
    {
      accessorKey: "video",
      header: ({ column }) => (
        <Label className="w-[50px] text-center text-xs">Video</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">{row.original.video}</div>
      ),
    },
    {
      accessorKey: "transactionDate",
      header: ({ column }) => (
        <Label className="w-[85px] text-center text-xs">Transaction Date</Label>
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.transactionDate);
        return (
          <div className="w-[85px] text-center text-xs">
            {format(date, "MMM-dd-yyyy")}
          </div>
        );
      },
    },
    {
      accessorKey: "expirationDate",
      header: ({ column }) => (
        <Label
          className="w-[85px] text-center text-xs flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("EndDate");
            setSortOrder(newSortOrder);
          }}
        >
          Expiration Date
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = row.original.expirationDate
          ? new Date(row.original.expirationDate)
          : null;

        return (
          <div className="w-[85px] text-center text-xs">
            {date ? format(date, "MMM-dd-yyyy") : ""}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Label className="w-[60px] text-center text-xs">Status</Label>
      ),
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <div
            className={
              status === "Active"
                ? "w-[100px] text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800 border border-blue-400 text-center"
                : status === "Not Yet Active"
                ? "w-[100px] text-[11px] font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800 border border-yellow-400 text-center"
                : "w-[100px] text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800 border border-red-400 text-center"
            }
          >
            {status}
          </div>
        );
      },
    },

    {
      accessorKey: "amountIncTax",
      header: ({ column }) => (
        <Label
          className="w-[85px] text-center text-xs flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("GrandTotal");
            setSortOrder(newSortOrder);
          }}
        >
          Amount Incl.
          <br />
          Tax
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="w-[85px] text-center text-xs">
            {"₱ " +
              row.original.amountIncTax.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },
    },
    {
      accessorKey: "discountAvailed",
      header: ({ column }) => (
        <Label
          className="w-[85px] text-center text-xs flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("Discount");
            setSortOrder(newSortOrder);
          }}
        >
          Discount
          <br />
          Availed
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="w-[80px] text-center text-xs">
            {"₱ " +
              row.original.discountAvailed.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },
    },
    {
      accessorKey: "amountPaid",
      header: ({ column }) => (
        <Label
          className="w-[95px] text-center text-xs flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("GrandTotal");
            setSortOrder(newSortOrder);
          }}
        >
          Amount Paid
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="w-[95px] text-center text-xs">
            {"₱ " +
              row.original.amountPaid.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },
    },
    {
      accessorKey: "discountSource",
      header: ({ column }) => (
        <Label className="w-[80px] text-center text-xs">
          Discounted Source
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[80px] text-center text-xs">
          {row.original.discountSource}
        </div>
      ),
    },
    {
      accessorKey: "paymentMethod",
      header: ({ column }) => (
        <Label className="w-[80px] text-center text-xs">Payment Method</Label>
      ),
      cell: ({ row }) => (
        <div className="w-[80px] text-center text-xs">
          {row.original.paymentMethod}
        </div>
      ),
    },
  ];

  const handleAdvanceSearch = (query: IMyIncomeAdvanceSearch) => {
    const queryparams: QueryParams = {
      page: 1,
      pageSize: pageSize,
      sortBy: sortBy,
      sortOrder: sortOrder,
      searchTerm: searchTerm,
      myIncomeAdvanceSearch: {
        purchaseItem: query.purchaseItem,
        feature: query.feature,
        validity: query.validity,
        status: query.status,
        companyName: query.companyName,
        transactionDateFrom: query.transactionDateFrom,
        transactionDateTo: query.transactionDateTo,
        expirationDateFrom: query.expirationDateFrom,
        expirationDateTo: query.expirationDateTo,
        paymentMethod: query.paymentMethod,
        amountPaidFrom: query.amountPaidFrom,
        amountPaidTo: query.amountPaidTo,
        discountSource: query.discountSource,
        dateFrom: query.dateFrom,
        dateTo: query.dateTo,
      },
    };

    setSearchTerm("");
    // handleButtonClick();
    setQueryParams(queryparams);
    setTrigger(true);
  };

  useEffect(() => {
    if (debouncedSearch.trim()) {
      setPage(1);
      setTriggerQuery(true);
      refetch();
    } else {
      setTriggerQuery(false);
    }
  }, [debouncedSearch]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!value) return;
    const from = `${value}-01`;
    const [year, month] = value.split("-");
    const lastDay = new Date(Number(year), Number(month), 0).getDate();
    const to = `${value}-${String(lastDay).padStart(2, "0")}`;

    setDateFrom(from);
    setDateTo(to);
    setdateToDisplay(value);
  };

  return (
    <div className="w-auto">
      {/* Title & Subtitle */}
      <div className="flex w-full">
        <div className="w-[93%] mb-2">
          <h2 className="text-xl font-semibold mb-0">My Income</h2>
          <h4 className="text-xs text-gray-500 mb-4 ml-3">
            List of all purchases
          </h4>
        </div>
        <div className="my-income-filter gap-2 pt-6 justify-end items-end text-end flex mb-2 mr-2 ">
          <Input
            type="month"
            name="dateFrom"
            value={dateToDisplay == "" ? currentMonth : dateToDisplay}
            onChange={handleMonthChange}
            className="w-full block dark:[color-scheme:dark]"
          />
        </div>
      </div>
      <div>
        {/* Summary Cards */}
        <div className="my-income-summary-cards flex gap-3 mb-4 rounded dark:text-black">
          {/* This Month Purchases */}
          <div className="border border-black rounded-lg p-2 bg-cyan-100 basis-[30%] dark:bg-[hsl(20_8%_12%)] dark:text-white">
            <h3 className="font-bold text-center text-xl">
              This Month Purchases
            </h3>
            <p className="text-center text-xs mb-2">
              For the month of {MyIncomeSummary?.dateFiltered}
            </p>
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr>
                  <th className="total bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1"></th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Job Ads
                  </th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Scout
                  </th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Banner
                  </th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Video
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="total bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white font-bold p-1 text-lg">
                    Total
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white p-1 text-lg font-semibold">
                    {MyIncomeSummary?.jobAds.toLocaleString("en-US")}
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white p-1 text-lg font-semibold">
                    {MyIncomeSummary?.scout.toLocaleString("en-US")}
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white p-1 text-lg font-semibold">
                    {MyIncomeSummary?.banner.toLocaleString("en-US")}
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white p-1 text-lg font-semibold">
                    {MyIncomeSummary?.video.toLocaleString("en-US")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* This Month Income */}
          <div className="border border-black rounded-lg p-2 bg-cyan-100 dark:bg-[hsl(20_8%_12%)] dark:text-white basis-[43%]">
            <h3 className="font-bold text-center text-xl">This Month Income</h3>
            <p className="text-center text-xs mb-2">
              For the month of {MyIncomeSummary?.dateFiltered}
            </p>
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr>
                  <th className="total bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1"></th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Price w/ VAT
                  </th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Discount Availed
                  </th>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Amount Paid
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="total bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white text-lg font-semibold p-1">
                    Total
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white text-lg font-semibold p-1">
                    ₱ {MyIncomeSummary?.priceWVat.toLocaleString()}
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white text-lg font-semibold p-1">
                    ₱ {MyIncomeSummary?.discountAvailed.toLocaleString()}
                  </td>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white text-lg font-semibold p-1">
                    ₱ {MyIncomeSummary?.amountPaid.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Annual Income */}
          <div className="border border-black rounded-lg p-2 bg-cyan-100 dark:bg-[hsl(20_8%_12%)] dark:text-white basis-[25%]">
            <h3 className="font-bold text-center text-xl">Annual Income</h3>
            <p className="text-center text-xs mb-2">as of today</p>
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr>
                  <th className="bg-white dark:bg-[hsl(20_8%_12%)] dark:text-white p-1">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="bg-cyan-200 dark:bg-[hsl(20_8%_12%)] dark:text-white p-1 text-lg font-semibold">
                    ₱ {MyIncomeSummary?.annualIncome.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Search Section */}
        <div className="my-income-search flex gap-2 mb-2 justify-end items-center">
          <Button onClick={handleAdvanceSearchClick}>Advance Search</Button>
          <Input
            placeholder="Filter company name..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              handleButtonClick();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleButtonClick();
            }}
            className="w-[17.6%] rounded text-primary"
          />
          <Button onClick={handleButtonClick}>
            <SearchIcon />
          </Button>
        </div>
      </div>
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={MyIncome?.items || []}
            columns={columns}
            isLoading={isLoadingRecords}
            pagination={{
              pageSize: MyIncome?.pageSize || 10,
              pageIndex: (MyIncome?.pageNumber ?? 1) - 1,
              pageCount: MyIncome?.totalPages || 1,
              hasNextPage: MyIncome?.hasNextPage || false,
              hasPreviousPage: MyIncome?.hasPreviousPage || false,
            }}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(1);
            }}
            onPageIndexChange={(newPageIndex) => {
              setPage(newPageIndex + 1);
            }}
            sorting={undefined}
            pageCount={MyIncome?.totalPages ?? 1}
            tableHeight={"h-[calc(100vh-390px)]"}
            onSortingChange={function (sorting: any): void {
              throw new Error("Function not implemented.");
            }}
          />
        </div>
      </div>

      <AdvanceSearchSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onApplyFilters={handleAdvanceSearch}
        // onClearFilters={handleClearFilters} // ✅ new propK
      />
      <OrderDetailsDialog
        isOpen={isDialogOpen}
        onClose={setDialogOpen}
        orderId={selectedTransactionId}
        clientId={selectedclientId}
      />
    </div>
  );
};

export default MyIncome;
