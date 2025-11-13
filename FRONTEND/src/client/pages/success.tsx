import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IPaymentInfo } from "@/models/clientModels/PremiumMembership/IPremiumMembership";
import { _clientMembershipPlan } from "@/services/client/PremiumMembershipService";
import { CircleCheckIcon } from "lucide-react";
import { useEffect, useState } from "react";

export default function Success() {
    const [paymentInfo, setPaymentInfo] = useState<IPaymentInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const subscriptionId = urlParams.get("subscriptionId");

        if (subscriptionId) {
            _clientMembershipPlan.getSubscriptionInfo(subscriptionId)
                .then((data) => {
                    setPaymentInfo(data);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    if (loading || !paymentInfo) {
        return null; // Or show a spinner/loading message if desired
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
            <Card className="max-w-md w-full space-y-6 p-6 bg-white rounded-lg shadow-lg dark:bg-gray-800">
                <div className="flex flex-col items-center">
                    <CircleCheckIcon className="text-green-500 h-16 w-16" />
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mt-4">Payment Successful</h1>
                    <p className="text-gray-500 text-center dark:text-gray-400 mt-2">
                        Thank you for subscribing. Your membership is now active.
                    </p>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4">
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Amount Paid:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-50">
                            {new Intl.NumberFormat("en-PH", {
                                style: "currency",
                                currency: "PHP",
                                minimumFractionDigits: 2,
                            }).format(paymentInfo.amount)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Payment Method:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-50">{paymentInfo.method}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Date &amp; Time:</span>
                        <span className="font-medium text-gray-900 dark:text-gray-50">
                            {new Intl.DateTimeFormat("en-PH", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            }).format(new Date(paymentInfo.date))}
                        </span>
                    </div>
                </div>
                <div className="flex justify-center">
                    <Button
                        onClick={() => window.location.href = "/client/dashboard"}
                        className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-2xl text-white bg-green-900"
                    >
                        Go to Dashboard
                    </Button>
                </div>
            </Card>
        </div>
    );
}
