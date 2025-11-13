import { Spinner } from "@/components/ui/spinner";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { _orderService } from "@/services/client/Orders/OrderService";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IOrderDetailsWithPaymentResponse } from "@/models/clientModels/Orders/IOrder";
import OrderDetailsCard from "@/client/pages/Orders/OrderDetails/components/OrderDetailsCard";
import OrderSummary from "@/client/pages/Orders/OrderDetails/components/OrderSummary";
import { getPaidOrderDetailsById } from "@/services/admin/MyIncome/MyIncome";
import { format } from "date-fns";

type Props = { orderId: string; clientId: string };

const PreviewOrderDetails = ({ orderId, clientId }: Props) => {
  const {
    data: orders,
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ["PreviewOrderDetails", orderId, clientId],
    queryFn: () => getPaidOrderDetailsById(orderId, clientId),
    staleTime: 5000,
  });

  const downloadOrderDetailMutation = useMutation({
    mutationFn: async (orderId: string) =>
      await _orderService.downloadOrderDetail(orderId),
    onSuccess: (res) => {
      toast.message("Order Detail was downloaded");
    },
    onError: (err) => {
      toast.error("Cannot download at the moment. Please try again later");
    },
  });

  const handleDownloadOrderDetail = async (id?: string) => {
    console.log(id, "ID PASS TO BACKEND");
    if (orderId) {
      downloadOrderDetailMutation.mutate(id);
    }
  };

  const getTotalInclTax = (orders: IOrderDetailsWithPaymentResponse[]) => {
    let subTotal = 0;
    let voucherCouponDiscountAmount = 0;

    const isSinglePurchase = orders.some((o) =>
      o.orderDetails.type.toLowerCase().includes("single purchase")
    );

    // If purchase type is single purchase, the voucher discount will be applied in the overall total of order items
    if (isSinglePurchase) {
      orders.forEach((order) => {
        subTotal += order.paymentDetails.amount * order.orderDetails?.qty; // tax and membership discount are already applied
      });
      //No need this one
      return subTotal;
      //   voucherCouponDiscountAmount = orders[0].orderDetails.voucherCouponAmount;
      //   return subTotal - voucherCouponDiscountAmount;
    } else {
      orders.forEach((order) => {
        const basePrice =
          (orders[0]?.orderDetails?.basePrice ?? 0) *
          orders[0].orderDetails?.qty;
        const vatRate = orders[0]?.orderDetails?.vatRate ?? 0;

        const totalWithVat = basePrice + basePrice * vatRate;
        subTotal += totalWithVat; // tax and membership discount are already applied
      });
      // else if not single purchase, it is already computed in the subtotal upon recording in DB
      return subTotal;
    }
  };

  return (
    <div className="pt-4">
      <div className="space-y-3">
        <div className="space-y-3">
          <div className="flex justify-between">
            <h3 className="text-xl font-semibold">Order Details</h3>
            {orders && (
              <Button
                size={"sm"}
                onClick={() =>
                  handleDownloadOrderDetail(orders[0]?.orderDetails.orderId)
                }
              >
                <Download /> Download Transaction
              </Button>
            )}
          </div>

          {isLoading && (
            <div className="flex justify-center">
              <Spinner />
            </div>
          )}

          {error && error.message == "NotFound" && (
            <div className="flex justify-center text-lg text-red-500 font-medium">
              Order not found. Please check the order ID.
            </div>
          )}

          {error && error.message != "NotFound" && (
            <div className="flex justify-center text-lg text-red-500 font-medium">
              Something went wrong while fetching order details.
            </div>
          )}

          {orders && (
            <div className="space-y-2">
              {/* Order Payment Details */}
              <div className="bg-sky-100 p-5 rounded-lg">
                <div className="grid grid-cols-4 items-center justify-start gap-6">
                  {/* If order contains multiple order transactions */}
                  {orders.length > 1 ? (
                    <OrderDetailItem
                      label={"Order Type"}
                      value={"Single Purchase"}
                    />
                  ) : (
                    <OrderDetailItem
                      label={"Order Type"}
                      value={orders[0].orderDetails.type}
                    />
                  )}

                  <OrderDetailItem
                    label={"Order Reference No."}
                    value={<p className="text-sky-800"> {orders[0].orderId}</p>}
                  />
                  <OrderDetailItem
                    label={"Payment Status"}
                    value={
                      <p className="bg-primary rounded-lg px-3 py-1 text-white text-sm">
                        {orders[0].orderDetails.status}
                      </p>
                    }
                  />

                  <OrderDetailItem
                    label={"Total (Incl. TAX)"}
                    value={
                      <p className="text-xl font-bold">
                        {formatToCurrency(getTotalInclTax(orders), "PHP")}{" "}
                      </p>
                    }
                  />
                  {orders[0].orderDetails.status.toLowerCase() == "paid" &&
                  orders[0].paymentDetails.transactionDate != null ? (
                    <OrderDetailItem
                      label={"Transaction Date"}
                      value={format(
                        orders[0].orderDetails.createDate,
                        "MMM dd yyyy hh:mm a"
                      )}
                    />
                  ) : (
                    <OrderDetailItem
                      label={"Date Ordered"}
                      value={format(
                        orders[0].orderDetails.createDate,
                        "MMM dd yyyy hh:mm a"
                      )}
                    />
                  )}

                  <OrderDetailItem
                    label={"Payment Method"}
                    value={orders[0].paymentDetails.paymentSource}
                  />
                  <OrderDetailItem
                    label={"Payment Reference No."}
                    value={
                      <p className="text-green-800">
                        {orders[0].paymentDetails.paymentReferenceId}
                      </p>
                    }
                  />

                  {orders[0].paymentDetails.paymentSource.toLowerCase() !=
                    "paypal" && (
                    <OrderDetailItem
                      label={"Payment Due Date"}
                      value={
                        <p className="text-sky-700">
                          {/* {order.paymentDetails.paymentReferenceId} */}-
                        </p>
                      }
                    />
                  )}
                </div>
              </div>
              <div className=" grid grid-cols-[1fr_3fr] gap-x-6 bg-sky-100 rounded-lg p-3">
                <div className="flex flex-col gap-y-2">
                  {orders.map((order) => (
                    <OrderDetailsCard orderDetails={order.orderDetails} />
                  ))}
                </div>

                <OrderSummary orders={orders} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviewOrderDetails;

interface OrderDetailsProps {
  label: string;
  value: string | JSX.Element;
}
const OrderDetailItem = ({ label, value }: OrderDetailsProps) => {
  return (
    <div className="flex flex-col items-start gap-y-3">
      <p className="text-muted-foreground">{label}</p>
      <div className="font-semibold">{value}</div>
    </div>
  );
};

const ItemDetail = ({ label, value }: OrderDetailsProps) => {
  return (
    <div className="grid grid-cols-[3fr_2fr]">
      <h3 className="text-muted-foreground">{label}</h3>
      <div className="font-semibold">{value}</div>
    </div>
  );
};
