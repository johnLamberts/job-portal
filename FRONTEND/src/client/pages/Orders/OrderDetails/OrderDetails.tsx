import { Spinner } from "@/components/ui/spinner";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { _orderService } from "@/services/client/Orders/OrderService";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import OrderDetailsCard from "./components/OrderDetailsCard";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IOrderDetailsWithPaymentResponse } from "@/models/clientModels/Orders/IOrder";
import OrderSummary from "./components/OrderSummary";
import { useEffect } from "react";
import { format } from "date-fns";

type Props = {};

const OrderDetails = (props: Props) => {
  const orderIdParams = useParams<{ orderId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = searchParams.get("pageNum") || "1";
  const pageSize = searchParams.get("pageSize") || "10";

  useEffect(() => {
    localStorage.setItem("pageNumber", page?.toString());
    localStorage.setItem("pageSize", pageSize?.toString());
  }, []);

  const orderId = orderIdParams.orderId ? orderIdParams.orderId : undefined;
  console.log("ORDER ID PARAMS", orderId);
  const {
    data: orders,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["orderDetails", orderId],
    queryFn: () => _orderService.getPaidOrderDetailsById(orderId),
    enabled: orderId != undefined,
    refetchOnWindowFocus: false,
  });

  const downloadOrderDetailMutation = useMutation({
    onMutate: () => {
      toast.loading("Downloading order details... Please wait", {
        id: "download-order",
      });
    },
    mutationFn: async (orderId: string) =>
      await _orderService.downloadOrderDetail(orderId),
    onSuccess: (res) => {
      toast.dismiss("download-order");
      toast.message("Successfully downloaded");
    },
    onError: (err) => {
      toast.dismiss("download-order");
      toast.error("Cannot download at the moment. Please try again later");
    },
  });

  const handleDownloadOrderDetail = async (id?: string) => {
    console.log(id, "ARAY KOOOOO");
    if (orderId) {
      downloadOrderDetailMutation.mutate(id);
    }
  };

  const getTotalInclTax = (orders: IOrderDetailsWithPaymentResponse[]) => {
    let subTotal = 0;
    let voucherCouponDiscountAmount = 0;

    orders.forEach((order) => {
      subTotal += order?.orderDetails?.amount; // tax and membership discount are already applied
    });

    const isSinglePurchase = orders.some((o) =>
      o.orderDetails.type.toLowerCase().includes("single purchase")
    );

    // If purchase type is single purchase, the voucher discount will be applied in the overall total of order items
    if (isSinglePurchase) {
      voucherCouponDiscountAmount = orders[0]?.orderDetails.voucherCouponAmount;
      return subTotal - voucherCouponDiscountAmount;
    } else {
      // else if not single purchase, it is already computed in the subtotal upon recording in DB
      return subTotal;
    }
  };

  const navigate = useNavigate();

  return (
    <div className="p-4">
      <div className="space-y-3">
        <Link
          to={""}
          onClick={() => navigate(-1)}
          className="flex justify-start gap-x-2 items-center text-sky-700"
        >
          <ArrowLeft className="w-6 h-6 " />
          <p className="text-base font-semibold">Back </p>
        </Link>

        <div className="px-7 space-y-3">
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
                      value={orders[0]?.orderDetails.type}
                    />
                  )}

                  <OrderDetailItem
                    label={"Order Reference No."}
                    value={
                      <p className="text-sky-800"> {orders[0]?.orderId}</p>
                    }
                  />
                  <OrderDetailItem
                    label={"Payment Status"}
                    value={
                      <p className="bg-primary rounded-lg px-3 py-1 text-white text-sm">
                        {orders[0]?.orderDetails.status}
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
                  {orders[0]?.orderDetails.status.toLowerCase() == "paid" &&
                  orders[0]?.paymentDetails.transactionDate != null ? (
                    <OrderDetailItem
                      label={"Transaction Date"}
                      value={format(
                        orders[0]?.orderDetails.createDate,
                        "MMM dd yyyy hh:mm a"
                      )}
                    />
                  ) : (
                    <OrderDetailItem
                      label={"Date Ordered"}
                      value={format(
                        orders[0]?.orderDetails.createDate,
                        "MMM dd yyyy hh:mm a"
                      )}
                    />
                  )}

                  <OrderDetailItem
                    label={"Payment Method"}
                    value={orders[0]?.paymentDetails.paymentSource}
                  />
                  <OrderDetailItem
                    label={"Payment Reference No."}
                    value={
                      <p className="text-green-800">
                        {orders[0]?.paymentDetails.paymentReferenceId}
                      </p>
                    }
                  />

                  {orders[0]?.paymentDetails.paymentSource.toLowerCase() !=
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

              {/* Item Details */}
              {/* <div className="space-y-3">
                <h3 className="text-xl font-semibold">Ordered Item details</h3>

                <div className="space-y-3 w-[60%]">
                  <ItemDetail
                    label={"Ordered Item"}
                    value={<p>{order.orderDetails.type} </p>}
                  />
                  <ItemDetail
                    label={"No. of Job Ad Credits"}
                    value={<p>x {order.orderDetails.jobAdCredits} </p>}
                  />
                  <ItemDetail
                    label={"No. of Scout Email Credits"}
                    value={<p>x {order.orderDetails.scoutEmailCredits} </p>}
                  />
                  <ItemDetail
                    label={"No. of Banner Ad Credits"}
                    value={<p>x {order.orderDetails.bannerAdCredits} </p>}
                  />
                  <ItemDetail
                    label={"No. of Video Ad Credits"}
                    value={<p>x {order.orderDetails.videoAdCredits} </p>}
                  />

                  <ItemDetail
                    label={"Start Date"}
                    value={<p>{formatDate(order.orderDetails.startDate)} </p>}
                  />

                  <ItemDetail
                    label={"End Date"}
                    value={<p>{formatDate(order.orderDetails.endDate)} </p>}
                  />
                </div>
              </div> */}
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

export default OrderDetails;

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
