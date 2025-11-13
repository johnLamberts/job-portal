import {
  Card,
  CardHeader,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { IOrderDetailsWithPaymentResponse } from "@/models/clientModels/Orders/IOrder";
import { useMemo } from "react";

type Props = {
  orders: IOrderDetailsWithPaymentResponse[];
};

const OrderSummary = ({ orders }: Props) => {
  const getTotalWithVatIncl = () => {
    const basePrice = orders[0]?.orderDetails?.basePrice ?? 0;
    const vatRate = orders[0]?.orderDetails?.vatRate ?? 0;

    const totalWithVat = basePrice + basePrice * vatRate;
    return formatToCurrency(totalWithVat, "PHP");
  };

  console.log(orders, "Orders Data");
  const getVatPercentage = () => {
    let vatPercentage = 0;

    if (orders[0]?.orderDetails?.vatRate == null) {
      vatPercentage = Math.round(
        ((orders[0]?.orderDetails?.vatAmount ?? 0) /
          ((orders[0]?.orderDetails?.basePrice ?? 0) +
            (orders[0]?.orderDetails?.vatAmount ?? 0))) *
          100
      );
    } else {
      vatPercentage = Math.round(orders[0]?.orderDetails?.vatRate * 100);
    }

    return vatPercentage;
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
        subTotal += order.paymentDetails.amount; // tax and membership discount are already applied
      });
      //No need this one
      return subTotal;
      //   voucherCouponDiscountAmount = orders[0]?.orderDetails?.voucherCouponAmount;
      //   return subTotal - voucherCouponDiscountAmount;
    } else {
      orders.forEach((order) => {
        const basePrice = order?.orderDetails?.basePrice ?? 0;
        const vatRate = order?.orderDetails?.vatRate ?? 0;

        const voucherDiscountRate =
          (order?.orderDetails?.voucherDiscountAmount ?? 0) / 100;
        const membershipDiscountRate =
          order?.orderDetails?.membershipDiscRate ?? 0;
        const manualDiscount =
          order?.orderDetails?.membershipDiscountAmount ?? 0;
        let totalWithVat = basePrice + basePrice * vatRate;
        let grandTotal = totalWithVat;

        // apply membership discount if greater than 0
        if (membershipDiscountRate > 0 && manualDiscount > 0) {
          grandTotal = grandTotal - totalWithVat * membershipDiscountRate;
        }
        if (order?.orderDetails?.type.includes("Manual Membership")) {
          grandTotal = grandTotal - manualDiscount;
        }
        // apply voucher discount if greater than 0
        if (voucherDiscountRate > 0) {
          grandTotal = grandTotal - grandTotal * voucherDiscountRate;
        }
        grandTotal = Math.round(grandTotal * 100) / 100;
        console.log(
          basePrice,
          vatRate,
          membershipDiscountRate,
          voucherDiscountRate,
          grandTotal,
          "WAHHHHHHHHHHHH"
        );

        subTotal += grandTotal;
      });

      return subTotal;
    }
  };

  console.log(orders, "ORDERSSSSSSSSS SUMMARYYYYYYYYYYYYY");
  return (
    <Card className="w-[60%] bg-white h-fit">
      <CardHeader className="text-xl font-bold">Order Summary</CardHeader>
      <CardContent className="">
        {orders[0]?.orderDetails?.type
          .toLowerCase()
          .includes("single purchase") ? (
          <SummaryBreakdownForSinglePurhcase orders={orders} />
        ) : (
          <div className="flex flex-col gap-y-3 rounded-md p-4 ">
            <div className="flex justify-between items-center ">
              <CardDescription className="font-medium text-muted-foreground text-lg">
                {/* If order contains multiple order transactions */}
                {orders.length > 1
                  ? "Single Purchase"
                  : orders[0]?.orderDetails?.type}
              </CardDescription>

              <CardDescription className="font-bold text-lg">
                {formatToCurrency(
                  orders[0]?.orderDetails?.basePrice ?? 0,
                  "PHP"
                )}
              </CardDescription>
            </div>
            <div className="flex justify-between items-center ">
              <CardDescription className="font-medium text-muted-foreground text-lg">
                VAT ({getVatPercentage()}%)
              </CardDescription>

              <CardDescription className="font-bold text-lg">
                {/* {formatToCurrency(orders[0]?.orderDetails?.vatAmount, "PHP")} */}
                {formatToCurrency(
                  (orders[0]?.orderDetails?.basePrice ?? 0) *
                    (orders[0]?.orderDetails?.vatRate ?? 0),
                  "PHP"
                )}
              </CardDescription>
            </div>

            <Separator />

            <div className="flex justify-between items-center ">
              <CardDescription className="font-medium text-muted-foreground text-lg">
                Total (VAT incl.)
              </CardDescription>

              <CardDescription className="font-bold text-lg">
                {getTotalWithVatIncl()}
              </CardDescription>
            </div>
            {orders[0]?.orderDetails?.membershipDiscountAmount != 0 &&
            orders[0]?.orderDetails?.type.includes("Manual") ? (
              <div className="flex justify-between items-center ">
                <CardDescription className="font-medium text-muted-foreground text-lg">
                  Purchase Disc.
                </CardDescription>

                <CardDescription className="font-bold text-lg text-red-500">
                  -{" "}
                  {formatToCurrency(
                    orders[0]?.orderDetails?.membershipDiscountAmount ?? 0,
                    "PHP"
                  )}
                </CardDescription>
              </div>
            ) : (
              <div className="flex justify-between items-center ">
                <CardDescription className="font-medium text-muted-foreground text-lg">
                  Membership Disc. (
                  {(orders[0]?.orderDetails?.membershipDiscRate ?? 0) * 100}%)
                </CardDescription>

                <CardDescription className="font-bold text-lg text-red-500">
                  -{" "}
                  {formatToCurrency(
                    orders[0]?.orderDetails?.membershipDiscountAmount ?? 0,
                    "PHP"
                  )}
                </CardDescription>
              </div>
            )}
            {orders[0]?.orderDetails?.voucherDiscountType != null && (
              <div className="flex justify-between items-center ">
                <CardDescription className="font-medium text-muted-foreground text-lg">
                  Coupon{" "}
                  {orders[0]?.orderDetails?.voucherDiscountType != null &&
                  orders[0]?.orderDetails?.voucherDiscountAmount &&
                  orders[0]?.orderDetails?.voucherDiscountType.toLocaleLowerCase() ==
                    "percentage"
                    ? `(${orders[0]?.orderDetails?.voucherDiscountAmount}%)`
                    : null}
                </CardDescription>

                <CardDescription className="font-bold text-lg text-red-500">
                  -{" "}
                  {formatToCurrency(
                    orders[0]?.orderDetails?.voucherCouponAmount,
                    "PHP"
                  )}
                </CardDescription>
              </div>
            )}

            <Separator />

            <div className="flex justify-between items-center ">
              <CardDescription className="font-bold text-lg">
                Grand Total:
              </CardDescription>

              <CardDescription className="font-bold text-lg">
                {formatToCurrency(getTotalInclTax(orders), "PHP")}
              </CardDescription>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface ISinglePurchaseBreakdownProps {
  orders: IOrderDetailsWithPaymentResponse[];
}
const SummaryBreakdownForSinglePurhcase = ({
  orders,
}: ISinglePurchaseBreakdownProps) => {
  const itemTotal = useMemo(() => {
    return orders.reduce(
      (sum, currOrder) =>
        sum + currOrder.paymentDetails.amount * currOrder.orderDetails.qty,
      0
    );
  }, [orders]);

  const membershipDiscountAmount = useMemo(() => {
    if (!orders || orders.length === 0) return 0;

    const order = orders[0];
    const rate = order.orderDetails?.membershipDiscRate ?? 0;
    const discountAmount = itemTotal * rate;

    return parseFloat(discountAmount.toFixed(2));
  }, [orders, itemTotal]);

  const voucherDiscountAmount = useMemo(() => {
    const order = orders[0];

    let voucherDiscountAmount = 0;
    if (
      order.orderDetails.voucherDiscountAmount &&
      order.orderDetails.voucherDiscountType == "Percentage"
    ) {
      voucherDiscountAmount =
        membershipDiscountAmount == null
          ? itemTotal * (order.orderDetails?.membershipDiscRate ?? 0)
          : membershipDiscountAmount -
            membershipDiscountAmount *
              ((order.orderDetails?.voucherDiscountAmount ?? 0) / 100);
    }
    if (
      order.orderDetails.voucherDiscountAmount &&
      order.orderDetails.voucherDiscountType == "Credits"
    ) {
      voucherDiscountAmount = order.orderDetails.voucherCouponAmount;
    }

    return voucherDiscountAmount;
  }, [orders]);

  const grandTotal = useMemo(() => {
    return itemTotal - membershipDiscountAmount - voucherDiscountAmount;
  }, [orders, itemTotal, voucherDiscountAmount]);

  console.log(
    itemTotal,
    voucherDiscountAmount,
    membershipDiscountAmount,

    "DISCCCOUUUNNNNNNNNNNNNTTTTTTTTT"
  );
  return (
    <div className="flex flex-col gap-y-3 rounded-md p-4 ">
      <div className="flex justify-between items-center ">
        <CardDescription className="font-medium text-muted-foreground text-lg">
          {/* If order contains multiple order transactions */}
          Items Total
        </CardDescription>

        <CardDescription className="font-bold text-lg">
          {formatToCurrency(itemTotal, "PHP")}
        </CardDescription>
      </div>
      {orders[0]?.orderDetails?.membershipDiscountAmount != null && (
        <div className="flex justify-between items-center ">
          <CardDescription className="font-medium text-muted-foreground text-lg">
            Membership Disc.{"("}
            {(orders[0]?.orderDetails?.membershipDiscRate ?? 0) * 100}
            {"%)"}
          </CardDescription>

          <CardDescription className="font-bold text-lg text-red-500">
            - {formatToCurrency(membershipDiscountAmount, "PHP")}
          </CardDescription>
        </div>
      )}
      {orders[0]?.orderDetails?.voucherDiscountType != null && (
        <div className="flex justify-between items-center ">
          <CardDescription className="font-medium text-muted-foreground text-lg">
            Coupon{" "}
            {orders[0]?.orderDetails?.voucherDiscountType != null &&
            orders[0]?.orderDetails?.voucherDiscountAmount &&
            orders[0]?.orderDetails?.voucherDiscountType.toLocaleLowerCase() ==
              "percentage"
              ? `(${orders[0]?.orderDetails?.voucherDiscountAmount}%)`
              : null}
          </CardDescription>

          <CardDescription className="font-bold text-lg text-red-500">
            - {formatToCurrency(voucherDiscountAmount, "PHP")}
          </CardDescription>
        </div>
      )}
      <Separator />

      <div className="flex justify-between items-center ">
        <CardDescription className="font-bold text-lg">
          Grand Total:
        </CardDescription>

        <CardDescription className="font-bold text-lg">
          {formatToCurrency(grandTotal, "PHP")}
        </CardDescription>
      </div>
    </div>
  );
};

export default OrderSummary;
