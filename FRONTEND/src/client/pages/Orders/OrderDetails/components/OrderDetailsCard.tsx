import Features from "@/client/pages/BuyPackage/components/Features";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { formatDate } from "@/helpers/dateFormatter";
import { IOrderReponse } from "@/models/clientModels/Orders/IOrder";

type Props = {
  orderDetails: IOrderReponse;
};

const OrderDetailsCard = ({ orderDetails }: Props) => {
  const getBasePrice = (subtotal: number, qty: number) => {
    return subtotal / qty;
  };

  const getVatAmount = (vatAmount: number, qty: number) => {
    return vatAmount / qty;
  };

  const getPriceWithVat = () => {
    return (
      orderDetails.basePrice + orderDetails.basePrice * orderDetails.vatRate
    );
  };

  const getMembershipDiscPercentage = (
    subTotal: number,
    qty: number,
    memDiscAmount: number
  ) => {
    return Math.trunc((memDiscAmount / subTotal) * 100);
  };

  const getSubTotal = (
    unitPrice: number,
    vatAmount: number,
    qty: number,
    subTotal: number
  ) => {
    const computedSubTotal = getPriceWithVat() * qty;

    return computedSubTotal;
  };
  console.log(orderDetails, "DETAILLLLLLSSSSSSSSSSSSSS");
  return (
    <Card className="bg-white">
      <CardContent className="pt-6">
        <CardDescription className="text-lg font-bold">
          {orderDetails.type}
        </CardDescription>
        <div className="my-4">
          <CardDescription className="text-2xl font-bold">
            {formatToCurrency(orderDetails.basePrice, "PHP")}
          </CardDescription>
        </div>

        <div className="flex flex-col gap-y-3">
          {orderDetails.jobAdCredits != 0 && (
            <Features
              description={`${orderDetails.jobAdCredits} Job Ad Credits`}
            />
          )}

          {orderDetails.scoutEmailCredits != 0 && (
            <Features
              description={`${orderDetails.scoutEmailCredits} Scout Email Credits`}
            />
          )}

          {orderDetails.bannerAdCredits != 0 && (
            <Features
              description={`${orderDetails.bannerAdCredits} Banner Ad Credits`}
            />
          )}

          {orderDetails.bannerAdCredits != 0 && (
            <Features
              description={`${orderDetails.videoAdCredits} Video Ad Credits`}
            />
          )}

          <Separator />

          <div className="flex justify-between items-center">
            <CardDescription>Validity</CardDescription>
            <CardDescription>
              {orderDetails.monthValidity}{" "}
              {`${orderDetails.monthValidity > 1 ? "months" : "month"}`}
            </CardDescription>
          </div>

          <Separator />

          <div className="flex justify-between items-center">
            <CardDescription>Activation Date</CardDescription>
            <CardDescription>
              {formatDate(orderDetails.startDate)}{" "}
            </CardDescription>
          </div>
          <div className="flex justify-between items-center">
            <CardDescription>Expiration Date</CardDescription>
            <CardDescription>
              {formatDate(orderDetails.endDate)}{" "}
            </CardDescription>
          </div>

          {orderDetails.type.toLowerCase().includes("single") && (
            <div className="space-y-1">
              <Separator />
              <div className="flex justify-between">
                <CardDescription>Base Price: </CardDescription>
                <CardDescription>
                  {formatToCurrency(orderDetails.basePrice, "PHP")}{" "}
                </CardDescription>
              </div>

              <div className="flex justify-between">
                <CardDescription>
                  VAT ({orderDetails.vatRate * 100}%):{" "}
                </CardDescription>
                <CardDescription>
                  {formatToCurrency(
                    orderDetails.basePrice * orderDetails.vatRate,
                    "PHP"
                  )}{" "}
                </CardDescription>
              </div>
              <div className="flex justify-between">
                <CardDescription>Price W/ Vat</CardDescription>
                <CardDescription>
                  {formatToCurrency(getPriceWithVat(), "PHP")}{" "}
                </CardDescription>
              </div>
              <div className="flex justify-between">
                <CardDescription>Qty</CardDescription>
                <CardDescription>x{orderDetails.qty} </CardDescription>
              </div>

              <div className="flex justify-between">
                <CardDescription>Sub Total</CardDescription>
                <CardDescription>
                  {formatToCurrency(
                    getSubTotal(
                      orderDetails.basePrice,
                      orderDetails.vatAmount,
                      orderDetails.qty,
                      orderDetails.basePrice
                    ),
                    "PHP"
                  )}{" "}
                </CardDescription>
              </div>
              <Separator />
              <div className="flex justify-between">
                <CardDescription className="">Grand Total:</CardDescription>
                <CardDescription className="">
                  {/* {formatToCurrency(orderDetails.amount, "PHP")}{" "} */}
                  {formatToCurrency(
                    getSubTotal(
                      orderDetails.basePrice,
                      orderDetails.vatAmount,
                      orderDetails.qty,
                      orderDetails.basePrice
                    ),
                    "PHP"
                  )}{" "}
                </CardDescription>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderDetailsCard;
