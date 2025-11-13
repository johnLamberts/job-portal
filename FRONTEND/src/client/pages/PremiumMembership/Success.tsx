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
import { useSearchParams } from "react-router-dom";

export interface Order {
  subscriptionid: string;
  membership: string;
  nextbilling: Date;
  features: string[];
  amount: number;
  monthValidity: number;
  jobAdCredits: number;
  scoutEmailCredits: number;
  bannerAdCredits: number;
  videoAdCredits: number;

  startDate: Date;
  endDate: Date;
  createDate: Date;
}

export interface SubscriptionDetails {
  subscriptionId: string;
  membership: string;
  status: string;
  nextBilling: Date;
  amountPaid: number;
  currency: string;
}

type Props = {};

const Success = (props: Props) => {
  const [searchParams] = useSearchParams();
  const subscriptionId = searchParams.get("subscriptionId");

  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const subscriptionIdqueryParams = queryParams.get("subscriptionId");

  const {
    data: data,
    isLoading,
    error,
  } = useQuery({
    queryFn: async () => {
      const response = await adminApi.get<SubscriptionDetails>(
        `/api/membership-plan/payment-confirmation/${subscriptionIdqueryParams}`
      );
      return response.data;
    },
    enabled: subscriptionIdqueryParams !== null,
    queryKey: ["confirmation", subscriptionIdqueryParams],
  });

  console.log(
    "===============================confimation ==============================="
  );
  console.log(queryParams);
  console.log(subscriptionIdqueryParams);
  console.log(data);
  console.log(isLoading);
  console.log(error);

  // const getTotalAmountPaid = (amountPaid: number) => {
  // return amountPaid < 0 ? 0 : amountPaid;
  // };

  // const groupedOrders = confirmation?.reduce((acc, o) => {
  // if (!acc[o.subscriptionid]) {
  // acc[o.subscriptionid] = [];
  // }
  // acc[o.subscriptionid].push(o);
  // return acc;
  // }, {});

  // if (confirmation != null)
  return (
    <div className="flex flex-col items-center justify-start pt-16 md:h-[calc(100dvh-70px)] bg-gray-100 px-4">
      {!isLoading && (
        <Card className="w-full max-w-lg p-6 shadow-lg">
          <CardHeader className="flex items-center justify-center">
            <CheckCircle className="text-green-600 w-12 h-12 mr-2" />
            <CardTitle className="text-3xl font-bold text-green-600">
              Payment Successful! 🎉
            </CardTitle>
          </CardHeader>
          <CardContent className="text-gray-700 mt-4 space-y-2">
            <p className="text-center text-muted-foreground">
              Thank you for subscribing. Your membership is now active!
            </p>
            <div className="p-4 space-y-2 bg-gray-100 rounded-md">
              <div className="p-2 space-y-1">
                <div className="flex justify-between ">
                  <p>
                    <strong>Subscription ID:</strong>
                  </p>
                  <p>{data?.subscriptionId}</p>
                </div>

                <div className="flex justify-between">
                  <p>
                    <strong>Next Billing Date:</strong>
                  </p>
                  <p>{formatDate(data?.nextBilling)}</p>
                </div>
                <div className="flex justify-between">
                  <p>
                    <strong>Membership:</strong>
                  </p>
                  <p>{data?.membership}</p>
                </div>

                <div className="flex justify-between">
                  <p>
                    <strong>Total Paid:</strong>
                  </p>
                  <p>{formatToCurrency(data?.amountPaid, "PHP")}</p>
                </div>
              </div>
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
      )}
    </div>
  );
};

export default Success;
