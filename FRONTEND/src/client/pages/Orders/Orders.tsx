import DataTable from "@/client/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { formatDate } from "@/helpers/dateFormatter";
import { IOrderDetailsWithPaymentResponse } from "@/models/clientModels/Orders/IOrder";
import { IPaginatedQueryParams } from "@/models/clientModels/queryModel/IPaginatedQueryModel";
import { _orderService } from "@/services/client/Orders/OrderService";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

type Props = {};

const Orders = (props: Props) => {
  const navigate = useNavigate();
  // const [orders, setOrders] = useState<
  //   PaginatedResponse<IOrderDetailsWithPaymentResponse> | undefined
  // >(undefined);
  const [queryParams, setQueryParams] = useState<IPaginatedQueryParams>({
    searchTerm: "",
    pageNumber: parseInt(localStorage.getItem("pageNumber") || "1", 10),
    pageSize: parseInt(localStorage.getItem("pageSize") || "10", 10),
    sortOrder: "desc",
    sortBy: "",
  });

  const {
    data: orders,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orders", queryParams],
    queryFn: () => _orderService.getAllPaidOrders(queryParams),
  });

  useEffect(() => {
    if (orders) {
      setQueryParams((prev) => ({
        ...prev,
        pageNumber: orders.pageNumber,
        pageSize: orders.pageSize,
      }));
      localStorage.removeItem("pageNumber");
      localStorage.removeItem("pageSize");
    }
  }, [orders]);

  console.log(orders, "CLIEEEEEEEENNNNNNNNNTTTTTTT");
  const columnDef: ColumnDef<IOrderDetailsWithPaymentResponse>[] = [
    {
      accessorKey: "orderType",
      header: () => <p className=" text-left">Order Type</p>,
      cell: ({ row }) => (
        <div className="flex justify-start underline text-sky-800">
          <Link
            to={`/client/orders/${row.original.orderDetails.orderId}?pageNum=${queryParams.pageNumber}&pageSize=${queryParams.pageSize}`}
          >
            {row.original.orderDetails.type}
          </Link>
        </div>
      ),
    },
    {
      accessorKey: "orderId",
      header: () => <p className="text-center">Order Reference No.</p>,
      cell: ({ row }) => (
        <div className="flex justify-center ">
          <p className="text-sky-700 font-semibold">{row.original.orderId}</p>
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: () => <p className="text-center">Amount Paid</p>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          {formatToCurrency(
            row.original.orderDetails.amount,
            row.original.orderDetails.currency
          )}
        </div>
      ),
    },
    {
      accessorKey: "paymentReferenceId",
      header: () => <p className="text-center">Payment Reference No.</p>,
      cell: ({ row }) => (
        <div className="flex justify-center ">
          <p className="text-green-700 font-semibold">
            {row.original.paymentDetails.paymentReferenceId}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "paymentSource",
      header: () => <p className="text-center">Payment Source</p>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <p>{row.original.paymentDetails.paymentSource}</p>
        </div>
      ),
    },
    {
      accessorKey: "transactionDate",
      header: () => <p className="text-center">Transaction Date</p>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <p>{formatDate(row.original.orderDetails.createDate)}</p>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <p className="text-center">Status</p>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <p className="text-green-700 font-semibold">
            {" "}
            {row.original.orderDetails.status}
          </p>
        </div>
      ),
    },
  ];

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const handlePageNumberChange = (updatedPageNumber: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageNumber });
  };

  return (
    <div className="space-y-3 p-4">
      <div className="flex justify-between">
        <h2 className="font-semibold text-xl">Orders</h2>
        <Button
          size={"sm"}
          variant={"outline"}
          onClick={() => navigate("/client/subscriptions/credits")}
        >
          View My Credits
        </Button>
      </div>
      <div className="px-2 py-5 ">
        <DataTable
          data={orders != null ? orders.items : []}
          columns={columnDef}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            console.warn("Nothing to sort");
          }}
          sorting={undefined}
          pagination={{
            pageSize: orders?.pageSize != null ? orders.pageSize : 1,
            pageIndex: orders?.pageNumber != null ? orders.pageNumber : 1,
            pageCount: orders?.totalPages != null ? orders.totalPages : 1,
            hasNextPage: orders?.hasNextPage ? orders.hasNextPage : false,
            hasPreviousPage: orders?.hasPreviousPage
              ? orders.hasPreviousPage
              : false,
          }}
          pageCount={orders?.totalPages != null ? orders.totalPages : 0}
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handlePageNumberChange}
          tableHeight={null}
        />
      </div>
    </div>
  );
};

export default Orders;
