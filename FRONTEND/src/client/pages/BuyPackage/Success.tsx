import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { adminApi } from "@/services/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/helpers/dateFormatter";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import React from "react";

export interface Order {
  orderId: string;
  orderPaymentId: number;
  type: string;
  amount: number;
  currency: string;
  monthValidity: number;
  jobAdCredits: number;
  scoutEmailCredits: number;
  bannerAdCredits: number;
  videoAdCredits: number;

  startDate: Date;
  endDate: Date;
  createDate: Date;
}
type Props = {};

const Success = (props: Props) => {
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const orderIdqueryParams = queryParams.get("orderId");
  const invoiceQueryParmas = queryParams.get("invoice_no");
  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
    queryFn: async () => {
      const response = await adminApi.get<Order>(
        `/api/orders/${orderIdqueryParams ?? invoiceQueryParmas}`
      );
      return response.data;
    },
    enabled: orderIdqueryParams !== null || invoiceQueryParmas !== null,
    queryKey: ["order", orderIdqueryParams ?? invoiceQueryParmas],
  });

  // const orderId = "12314sasd123";
  // const packageName = "Premium";
  // const jobAdCredits = 10;
  // const amount = 120.0;

  const getTotalAmountPaid = (amountPaid: number) => {
    return amountPaid < 0 ? 0 : amountPaid;
  };
  console.log("order", order);
  const groupedOrders = order?.reduce((acc, o) => {
    if (!acc[o.orderId]) {
      acc[o.orderId] = [];
    }
    acc[o.orderId].push(o);
    return acc;
  }, {});

  if (order != null)
    return (
      <div className="flex flex-col items-center justify-start pt-16 md:h-[calc(100dvh-70px)] bg-gray-100 px-4">
        <Card className="w-full max-w-lg p-6 shadow-lg">
          <CardHeader className="flex items-center justify-center">
            <CheckCircle className="text-green-600 w-12 h-12 mr-2" />
            <CardTitle className="text-3xl font-bold text-green-600">
              {orderIdqueryParams
                ? "Payment Successful! 🎉"
                : "Invoice Generated!"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700 mt-4 space-y-2">
            <p className="text-center text-muted-foreground">
              {orderIdqueryParams
                ? "Thank you for your purchase! Your credits have been successfully added to your account."
                : "Your invoice has been generated and sent to your email. Please follow the instructions to complete the payment."}
            </p>

            <div className="p-4 space-y-2 bg-gray-100 rounded-md">
              {Object.entries(groupedOrders).map(([orderId, items]) => (
                <div key={orderId}>
                  <div className="flex justify-between ">
                    <p>
                      <strong>Order ID:</strong>
                    </p>
                    <p>{orderId}</p>
                  </div>

                  <div className="flex justify-between">
                    <p>
                      <strong>Date:</strong>
                    </p>
                    <p>{formatDate(items[0].createDate)}</p>{" "}
                    {/* use first item's date */}
                  </div>

                  <div className="">
                    <div className="space-y-2">
                      <p>
                        <strong>Credits Purchased:</strong>
                      </p>
                      <div className="grid grid-cols-[1fr_2fr] ">
                        <div></div>
                        <div className="text-muted-foreground flex flex-col">
                          {items.map((o, i) => (
                            <React.Fragment key={i}>
                              {o.jobAdCredits !== 0 && (
                                <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
                                  <p>
                                    <span className="text-xs">x</span>
                                    <span className="font-semibold">
                                      {o.jobAdCredits}
                                    </span>
                                  </p>
                                  <p>Job Ad Credits</p>
                                </div>
                              )}

                              {o.scoutEmailCredits !== 0 && (
                                <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
                                  <p>
                                    <span className="text-xs">x</span>
                                    <span className="font-semibold">
                                      {o.scoutEmailCredits}
                                    </span>
                                  </p>
                                  <p>Scout Email Credits</p>
                                </div>
                              )}

                              {o.bannerAdCredits !== 0 && (
                                <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
                                  <p>
                                    <span className="text-xs">x</span>
                                    <span className="font-semibold">
                                      {o.bannerAdCredits}
                                    </span>
                                  </p>
                                  <p>Banner Ad Credits</p>
                                </div>
                              )}

                              {o.videoAdCredits !== 0 && (
                                <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
                                  <p>
                                    <span className="text-xs">x</span>
                                    <span className="font-semibold">
                                      {o.videoAdCredits}
                                    </span>
                                  </p>
                                  <p>Video Ad Credits</p>
                                </div>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <p>
                      <strong>Total Paid:</strong>
                    </p>
                    <p>
                      {formatToCurrency(
                        getTotalAmountPaid(
                          items.reduce((sum, o) => sum + o.amount, 0)
                        ),
                        "PHP"
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col items-center mt-2 space-y-4">
            <Button onClick={() => navigate("/client/dashboard")}>
              Go to Dashboard
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              If you have any questions, please contact us at{" "}
              <a
                href="mailto:support@bilingual-job.com"
                className="text-blue-600"
              >
                support@bilingual-job.com
              </a>
            </p>
          </CardFooter>
        </Card>
      </div>
    );
  // if (order != null)
  //   return (
  //     <div className="flex flex-col items-center justify-start pt-16 md:h-[calc(100dvh-70px)] bg-gray-100 px-4">
  //       <Card className="w-full max-w-lg p-6 shadow-lg">
  //         <CardHeader className="flex items-center justify-center">
  //           <CheckCircle className="text-green-600 w-12 h-12 mr-2" />
  //           <CardTitle className="text-3xl font-bold text-green-600">
  //             {orderIdqueryParams
  //               ? "Payment Successful! 🎉"
  //               : "Invoice Generated!"}
  //           </CardTitle>
  //         </CardHeader>
  //         <CardContent className="text-gray-700 mt-4 space-y-2">
  //           <p className="text-center text-muted-foreground">
  //             {orderIdqueryParams
  //               ? "Thank you for your purchase! Your credits have been successfully added to your account."
  //               : "Your invoice has been generated and sent to your email. Please follow the instructions to complete the payment."}
  //           </p>

  //           <div className="p-4 space-y-2 bg-gray-100 rounded-md">
  //             <div className="flex justify-between ">
  //               <p>
  //                 <strong>Order ID:</strong>
  //               </p>
  //               <p>{order?.orderId}</p>
  //             </div>

  //             <div className="flex justify-between">
  //               <p>
  //                 <strong>Date:</strong>
  //               </p>

  //               <p> {formatDate(order.createDate)}</p>
  //             </div>

  //             <div className="">
  //               <div className="space-y-2">
  //                 <p>
  //                   <strong>Credits Purchased:</strong>
  //                 </p>
  //                 <div className="grid grid-cols-[1fr_2fr] ">
  //                   <div></div>
  //                   <div className="text-muted-foreground flex flex-col">
  //                     {order.jobAdCredits !== 0 && (
  //                       <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
  //                         <p>
  //                           <span className="text-xs">x</span>
  //                           <span className="font-semibold">
  //                             {order.jobAdCredits}
  //                           </span>{" "}
  //                         </p>
  //                         <p>Job Ad Credits</p>
  //                       </div>
  //                     )}

  //                     {order.scoutEmailCredits !== 0 && (
  //                       <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
  //                         <p>
  //                           <span className="text-xs">x</span>
  //                           <span className="font-semibold">
  //                             {order.scoutEmailCredits}
  //                           </span>{" "}
  //                         </p>
  //                         <p>Scout Email Credits</p>
  //                       </div>
  //                     )}

  //                     {order.bannerAdCredits !== 0 && (
  //                       <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
  //                         <p>
  //                           <span className="text-xs">x</span>
  //                           <span className="font-semibold ">
  //                             {order.bannerAdCredits}
  //                           </span>{" "}
  //                         </p>
  //                         <p>Banner Ad Credits</p>
  //                       </div>
  //                     )}

  //                     {order.videoAdCredits !== 0 && (
  //                       <div className="grid grid-cols-[1fr_2fr] gap-x-3 text-sm">
  //                         <p>
  //                           <span className="text-xs">x</span>
  //                           <span className=" font-semibold">
  //                             {order.videoAdCredits}
  //                           </span>{" "}
  //                         </p>

  //                         <p>Video Ad Credits</p>
  //                       </div>
  //                     )}
  //                   </div>
  //                 </div>
  //               </div>
  //             </div>

  //             <div className="flex justify-between">
  //               <p>
  //                 <strong>Total Paid:</strong>
  //               </p>
  //               <p>
  //                 {formatToCurrency(getTotalAmountPaid(order.amount), "PHP")}
  //               </p>
  //             </div>
  //           </div>
  //         </CardContent>
  //         <CardFooter className="flex justify-center gap-4 mt-4">
  //           <Button onClick={() => navigate("/client/dashboard")}>
  //             Go to Dashboard
  //           </Button>
  //         </CardFooter>
  //       </Card>
  //     </div>
  //   );
};

export default Success;
