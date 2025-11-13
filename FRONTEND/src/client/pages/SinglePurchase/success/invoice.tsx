import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { formatDate } from "@/helpers/dateFormatter";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { useEffect, useState } from "react";
import { _adminOrderService } from "@/services/admin/Order/order";

type Props = {};

const SuccessPageInvoice = (props: Props) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [order, setOrderInfo] = useState<any>(null);
  useEffect(() => {
    let triggered = false;

    if (!triggered) {
      const urlParams = new URLSearchParams(window.location.search);
      const invoiceNo = urlParams.get("invoice_no");
      const orderId = urlParams.get("orderId");

      if (invoiceNo) {
        _adminOrderService
          .getInvoiceInfo(invoiceNo)
          .then((data) => {
            setOrderInfo(data);
          })
          .finally(() => setLoading(false));
      } else if (orderId) {
        _adminOrderService
          .getPaypalInfo(orderId)
          .then((data) => {
            setOrderInfo(data);
          })
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }

      triggered = true;
    }
  }, []);

  const getTotalAmountPaid = (amountPaid: number) => {
    return amountPaid < 0 ? 0 : amountPaid;
  };

  // const order = {
  //     orderId: 'INV-20240513-001',
  //     createDate: new Date().toISOString(),
  //     paymentMethod: 'invoice',
  //     amount: 4999.99,
  // };

  if (loading || !order) {
    return (
      <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-75 z-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-start pt-16 md:h-[calc(100dvh-70px)] px-4">
      <Card className="w-full max-w-lg p-6 shadow-lg">
        <CardHeader className="flex flex-col items-center text-center">
          <CheckCircle className="text-green-600 w-12 h-12 mb-2" />
          <CardTitle className="text-2xl font-bold text-green-600">
            {order.paymentMethod === "Invoice"
              ? "Invoice Generated!"
              : "Payment Successful!"}
          </CardTitle>
          <p className="text-muted-foreground text-sm mt-1">
            {order.paymentMethod === "Invoice"
              ? "Your invoice has been generated and sent to your email. Please follow the instructions to complete the payment."
              : "Thank you for your purchase! Your credits have been successfully added to your account."}
          </p>
        </CardHeader>

        <CardContent className="text-gray-700 mt-6 space-y-4">
          <div className="p-4 bg-blue-50 rounded-md shadow-sm space-y-3">
            <div className="flex justify-between text-sm">
              <p>
                <strong>Order ID:</strong>
              </p>
              <p>{order?.orderId}</p>
            </div>
            <hr />
            <div className="flex justify-between text-sm">
              <p>
                <strong>Date:</strong>
              </p>
              <p>{formatDate(order.createDate)}</p>
            </div>
            <hr />
            <div className="flex justify-between text-sm">
              <p>
                <strong>Payment Method:</strong>
              </p>
              <p className="capitalize">{order.paymentMethod}</p>
            </div>
            <hr />
            <div className="flex justify-between text-sm">
              <p>
                <strong>
                  {order.paymentMethod === "Invoice"
                    ? "Total Amount:"
                    : "Total Paid:"}
                </strong>
              </p>
              <p>{formatToCurrency(getTotalAmountPaid(order.amount), "PHP")}</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col items-center mt-6 space-y-4">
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
};

export default SuccessPageInvoice;
