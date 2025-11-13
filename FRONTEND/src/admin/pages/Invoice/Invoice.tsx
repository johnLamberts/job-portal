import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  IInvoiceCount,
  IInvoiceQueryParams,
  IInvoiceResponse,
} from "@/models/adminModels/IInvoice";
import { useMutation, useQuery } from "@tanstack/react-query";

import moment from "moment";
import { Check, CircleStop, Download } from "lucide-react";
import { toast } from "sonner";
import ConfirmPaymentAlertDialog from "./components/AlertConfirmPaymentDialog";
import VoidPaymentAlertDialog from "./components/AlertVoidPaymentDialog";
import { _invoiceService } from "@/services/admin/Invoice/invoice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import { QueryParams } from "@/models/adminModels/queryparams";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { useFilter } from "@/admin/hooks/useFilter";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import SearchInvoice from "./components/SearchInvoice";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type props = {};
const Invoice = (props: props) => {
  //const [filterValue, setFilterValue] = useState<string>("");

  const [isOpenConfirmPaymentDialog, setIsOpenConfirmPaymentDialog] =
    useState<boolean>(false);
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [filters, setFilters] = useState<IInvoiceQueryParams>({});
  const [isOpenVoidPaymentDialog, setIsOpenVoidPaymentDialog] =
    useState<boolean>(false);
  const [totalItems, settotalItems] = useState<number>(10);
  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("createdAt", "desc");
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    invoiceSearch: {
      companyName: "",
      invoiceNumber: "",
      dateOrderedFrom: undefined,
      dateOrderedTo: undefined,
      dueDateFrom: undefined,
      dueDateTo: undefined,
      status: "",
    },
  });
  //const [data, setData] = useState<IPaginatedResponse<IInvoiceResponse[]>>();
  const {
    data,
    refetch: refetchInvoices,
    isLoading,
  } = useQuery({
    queryFn: async () => {
      const invoices = await _invoiceService.getInvoices(queryParams);
      //setData(invoices?.items || []);
      // settotalPages(invoices.totalPages);
      // settotalItems(invoices.totalItems);
      console.log("invoices", invoices);
      return invoices;
    },
    queryKey: ["data", queryParams],
    refetchOnWindowFocus: false,
    //enabled: false, // Disable automatic query execution
    refetchInterval: 5000,
  });

  const invoiceCountData = useQuery<IInvoiceCount>({
    queryFn: () => _invoiceService.getInvoiceCount(),
    queryKey: ["invoiceCountData"],
    refetchOnWindowFocus: false,
    refetchInterval: 5000,
  });
  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1, // Increment page by 1 for API
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);
  // useEffect(() => {
  //   refetchInvoices();
  //   setInvoiceNumber("");
  // }, [queryParams]);

  // const handlePageIndexChange = (updatedPageIndex: number) => {
  //   setQueryParams({
  //     ...queryParams,
  //     page: updatedPageIndex,
  //   });
  // };

  // const handlePageSizeChange = (updatedPageSize: number) => {
  //   setQueryParams({
  //     ...queryParams,
  //     pageSize: updatedPageSize,
  //   });
  // };

  // Mutation for confirming payment
  const mutation = useMutation({
    mutationFn: (invoiceNumber: string) =>
      _invoiceService.confirmPayment(invoiceNumber),
    onMutate: () => {
      toast.loading("Confirming payment...", {
        id: "confirm-payment",
      });
    },
    onSuccess: async (response) => {
      toast.dismiss("confirm-payment");
      toast.success("Payment Confirmed Successfully!");
      setInvoiceNumber("");
      refetchInvoices();
    },
    onError: (error: any) => {
      toast.dismiss("confirm-payment");
      toast.error(
        error.message || "An error occurred while confirming payment."
      );
    },
  });

  const handleConfirmPayment = (invoiceNumber: string) => {
    mutation.mutate(invoiceNumber);
  };

  // Mutation for downloading invoice
  const DownloadMutation = useMutation({
    mutationFn: async (invoiceNumber: string) => {
      return await _invoiceService.generateInvoice(invoiceNumber);
    },
    onMutate: async () => {
      toast.loading("Downloading invoice...", {
        id: "invoice-download",
      });
    },
    onSuccess: async (response, invoiceNumber) => {
      toast.dismiss("invoice-download");
      setInvoiceNumber("");
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${invoiceNumber}_${moment().format(
        "YYYYMMDDHHmmss"
      )}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Invoice downloaded successfully!");
    },
    onError: async (error: any) => {
      toast.dismiss("invoice-download");
      toast.error(
        error.message || "An error occurred while downloading the invoice."
      );
    },
  });

  const handleDownloadInvoice = async (invoiceNumber: string) => {
    await DownloadMutation.mutateAsync(invoiceNumber);
  };

  // Mutation for voiding payment
  const voidMutation = useMutation({
    mutationFn: (invoiceNumber: string) =>
      _invoiceService.voidPayment(invoiceNumber),
    onMutate: () => {
      toast.loading("Voiding payment...", {
        id: "void-payment",
      });
    },
    onSuccess: async (response) => {
      toast.dismiss("void-payment");
      toast.success("The payment has been successfully voided.");
      setInvoiceNumber("");
      refetchInvoices();
    },
    onError: (error: any) => {
      toast.dismiss("void-payment");
      toast.error(error.message || "An error occurred while voiding payment.");
    },
  });

  const handleVoidPayment = (invoiceNumber: string) => {
    voidMutation.mutate(invoiceNumber);
  };

  const columns: ColumnDef<IInvoiceResponse>[] = [
    {
      accessorKey: "dateordered",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Date Ordered</Label>
      ),
      // cell: (info) => <span className="">{info.getValue() as string}</span>,
      cell: ({ row }) => (
        <span className="text-left text-sm">
          {format(row.original.dateOrdered, "MMMM dd, yyyy")}
        </span>
      ),
    },
    {
      accessorKey: "invoiceNumber",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Invoice Number</Label>
      ),
      cell: (info) => (
        <span className="font-bold text-sm">{info.getValue() as string}</span>
      ),
    },
    {
      accessorKey: "itemDescription",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Item Description</Label>
      ),
      cell: (info) => {
        const value = info.getValue() as string;

        // ✅ If it's already a "Customized Package", just return as is
        if (value.startsWith("Customized Package")) {
          return <span className="text-sm">{value}</span>;
        }

        // 🔹 Otherwise format like before
        const parts = value.split(",").map((s) => s.trim());
        const prefix = parts[0].split("(")[0].trim();
        const suffixes = parts.map((p) =>
          p.substring(p.indexOf("(") + 1, p.lastIndexOf(")")).trim()
        );
        const formatted = `${prefix} ( ${suffixes.join(", ")} )`;

        return <span className="text-sm">{formatted}</span>;
      },
    },

    {
      accessorKey: "companyName",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Company Name</Label>
      ),
      cell: (info) => (
        <span className="text-sm">{info.getValue() as string}</span>
      ),
    },
    {
      accessorKey: "amount",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Amount Incl. VAT</Label>
      ),
      cell: (info) => (
        <span className="text-sm">
          {new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: info.row.original.currency,
          }).format(info.getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: "dueDate", // changed from "dateordered"
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Due Date</Label>
      ),
      cell: ({ row }) => {
        const rawDateOrder = row.original.dateOrdered;
        const dateOrder = new Date(rawDateOrder);

        if (isNaN(dateOrder)) {
          return <span className="text-red-500">Invalid Date</span>;
        }

        const adjusteddateOrder = new Date(dateOrder);
        adjusteddateOrder.setDate(adjusteddateOrder.getDate() + 30);

        return (
          <span className="text-left text-sm">
            {format(adjusteddateOrder, "MMMM dd, yyyy")}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Status</Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="text-left max-w-fit text-sm">
            {row.original.status === "PAID" ? (
              <span className="text-green-700 font-semibold">
                {row.original.status}
              </span>
            ) : row.original.status == "VOID" ? (
              <span className="text-red-500 font-semibold">
                {row.original.status}
              </span>
            ) : (
              <span className="text-yellow-500 font-semibold">
                {row.original.status}
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "Admin_update",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Admin Update</Label>
      ),
      cell: ({ row }) => {
        return (
          <span className="text-sm">
            {row.original.admin_update == null
              ? ""
              : format(row.original.admin_update, "MMM dd yyyy")}
          </span>
        );
      },
    },
    {
      accessorKey: "action",
      header: ({ column }) => (
        <Label className="font-semibold text-sm">Actions</Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="flex justify-between items-center gap-2 max-w-fit">
            {row.original.status === "PENDING" && (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => {
                          setIsOpenConfirmPaymentDialog(true);
                          setInvoiceNumber(row.original.invoiceNumber);
                        }}
                      >
                        <Check />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Confirm Payment</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setIsOpenVoidPaymentDialog(true);
                          setInvoiceNumber(row.original.invoiceNumber);
                        }}
                      >
                        <CircleStop />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent> Void Invoice</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            )}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      DownloadMutation?.status === "unpaid" &&
                      DownloadMutation.variables === row.original.invoiceNumber
                    }
                    onClick={() =>
                      handleDownloadInvoice(row.original.invoiceNumber)
                    }
                  >
                    <Download />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {DownloadMutation?.status === "unpaid" &&
                  DownloadMutation.variables === row.original.invoiceNumber
                    ? "Downloading..."
                    : "Download Invoice"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];

  console.log(data, "Invoice data");
  // Count summary based on invoice status
  const invoiceSummary = useMemo(() => {
    //const unpaid = invoiceCountData.data?.unpaid || 0;
    const pending = invoiceCountData.data?.pending || 0;
    const paid = invoiceCountData.data?.paid || 0;
    const voided = invoiceCountData.data?.void || 0;
    const total = invoiceCountData.data?.total || 0;
    return [pending, paid, voided, total];
  }, [invoiceCountData.data?.pending]);

  const handleSearchChange = (filters: IInvoiceQueryParams) => {
    setFilters(filters);
    handlePageChange(0);
    setQueryParams((prev) => ({
      ...prev,
      page: 1,
      invoiceSearch: filters,
    }));
  };
  const filterCount = queryParams.invoiceSearch;
  const activeFilterCount = Object.values(filterCount).filter(
    (val) => val !== "" && val !== null && val !== undefined
  ).length;

  return (
    <ScrollArea className="h-auto overflow-y-auto pr-1">
      <div className="flex flex-wrap lg:flex-nowrap justify-between items-start gap-4 mb-2">
        {/* Left: Order Summary */}
        <div className="flex flex-col w-full lg:w-1/3">
          <h1 className="text-xl font-semibold ">Order Management</h1>
          <p className="text-xs text-gray-500 mb-4 ml-3">
            Orders with Payment via Bank Transfer.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-14">
            {["Pending", "Paid", "Void", "Total"].map((label, index) => (
              <Card
                key={label}
                className="p-2 w-full h-20 hover:scale-103 hover:border-yellow-500 hover:border-[2px] flex flex-col justify-center items-center"
              >
                <CardHeader className="p-0 mb-2">
                  <CardTitle className="text-lg text-center">{label}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <h2 className="text-lg font-bold text-center">
                    {new Intl.NumberFormat("en-US").format(
                      invoiceSummary[index]
                    )}
                  </h2>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        {/* Right: Filter Form */}
        <SearchInvoice onSearchChange={handleSearchChange} />
      </div>

      {isLoading && (
        <div className="flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      {!isLoading && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <p className="text-black-500 ml-2 font-bold">
              {data?.totalItems} {data?.totalItems === 1 ? "Result" : "Results"}
            </p>

            <p className="text-black-500 mr-2 font-bold text-right">
              {activeFilterCount} Filter{" "}
              {activeFilterCount === 1 ? "condition" : "conditions"} selected
            </p>
          </div>
          <div className="admin-table-wrapper">
            <div className="admin-table">
              <DataTableAdmin
                data={data?.items || []}
                columns={columns || []}
                isLoading={isLoading}
                pagination={{
                  pageSize: pageSize,
                  pageIndex: page,
                  pageCount: data?.totalPages || 1,
                  hasNextPage: data?.hasNextPage || false,
                  hasPreviousPage: data?.hasPreviousPage || false,
                }}
                tableHeight={"h-[calc(105vh-390px)]"}
                sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
                onSortingChange={(newSorting) => {
                  if (newSorting.length) {
                    setSortBy(newSorting[0].id);
                    setSortOrder(newSorting[0].desc ? "desc" : "asc");
                  }
                }}
                pageCount={data?.totalPages || 0}
                onPageSizeChange={handlePageSizeChange}
                onPageIndexChange={handlePageChange}
              />
            </div>
          </div>
        </div>
      )}

      <ConfirmPaymentAlertDialog
        isOpen={isOpenConfirmPaymentDialog}
        onOpenChange={setIsOpenConfirmPaymentDialog}
        onConfirm={() => {
          handleConfirmPayment(invoiceNumber);
        }}
      />
      <VoidPaymentAlertDialog
        isOpen={isOpenVoidPaymentDialog}
        onOpenChange={setIsOpenVoidPaymentDialog}
        onVoid={() => {
          handleVoidPayment(invoiceNumber);
        }}
      />
    </ScrollArea>
  );
};

export default Invoice;
