import {
  ArrowLeft,
  ShieldCheck,
  BadgeDollarSign,
  Badge,
  CreditCard,
  Smartphone,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useNavigate, useLocation } from "react-router-dom";
import {
  PayPalButtons,
  PayPalScriptProvider,
  ReactPayPalScriptOptions,
  type PayPalButtonsComponentProps,
  FUNDING,
} from "@paypal/react-paypal-js";
import { useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";
import { adminApi } from "@/services/axiosInstance";
import { AxiosError } from "axios";
//Added by Jason
import { MembershipContext } from "@/client/hooks/membershipContext";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";

//const clientKey = import.meta.env.VITE_PAYPAL_CLIENT_KEY;

// RequestPremiumMembershipSubscription.ts
export interface RequestPremiumMembershipSubscription {
  subscriptionId: string;
  orderId: string;
}

const getPlanBadge = (planName?: string) => {
  const cleanName = planName?.trim().toLowerCase();
  switch (cleanName) {
    case "bronze":
      return {
        label: "Bronze Plan",
        icon: <BadgeDollarSign className="w-4 h-4 text-amber-700" />,
        bgClass: "bg-amber-100",
        textClass: "text-amber-800",
      };
    case "silver":
      return {
        label: "Silver Plan",
        icon: <BadgeDollarSign className="w-4 h-4 text-gray-400" />,
        bgClass: "bg-gray-100",
        textClass: "text-gray-800",
      };
    case "gold":
      return {
        label: "Gold Plan",
        icon: <BadgeDollarSign className="w-4 h-4 text-yellow-500" />,
        bgClass: "bg-yellow-100",
        textClass: "text-yellow-800",
      };
    default:
      return {
        label: "Premium Plan",
        icon: <BadgeDollarSign className="w-4 h-4 text-gray-600" />,
        bgClass: "bg-gray-100",
        textClass: "text-gray-800",
      };
  }
};

const CheckoutPage = () => {
  //Added by jason
  //ManageState of this component then use it on AppSidebar
  const { setMembership } = useContext(MembershipContext);

  const navigate = useNavigate();
  const location = useLocation();
  const { selectedPlan } = location.state || {};

  const clientApiKey = import.meta.env.VITE_PAYPAL_CLIENT_KEY;
  const initialOptions: ReactPayPalScriptOptions = {
    clientId: clientApiKey,
    components: "buttons",
    intent: "subscription", // Important for subscriptions capture, authorize, subscription
    vault: true,
    dataSdkIntegrationSource: "button",
  };

  const styles: PayPalButtonsComponentProps["style"] = {
    shape: "rect",
    layout: "vertical",
  };
  // Precompute total with tax
  const totalPriceWithTax = useMemo(() => {
    const monthlyPrice = selectedPlan?.monthlyPrice ?? 0;
    const taxRate = (selectedPlan?.tax ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = parseFloat((monthlyPrice * taxRate).toFixed(2)); // Calculate actual tax amount
    return monthlyPrice + taxAmount;
  }, [selectedPlan]);

  const totalTax = useMemo(() => {
    const monthlyPrice = selectedPlan?.monthlyPrice ?? 0;
    const taxRate = (selectedPlan?.tax ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = parseFloat((monthlyPrice * taxRate).toFixed(2)); // Calculate actual tax amount
    return taxAmount;
  }, [selectedPlan]);
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);

  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  //PayPal
  const handlesCreateSubscription = (data: any, actions: any) => {
    console.log("You are about to see the object selected plan");
    console.log(selectedPlan.paypalPlanId);
    console.log(data);
    console.log(actions);

    return actions.subscription.create({
      plan_id: selectedPlan.paypalPlanId,
    });
  };
  const handlesOnApprove = useCallback(async (data: any, actions: any) => {
    try {
      console.log(
        "********************** You are on Checkout Component *******************************"
      );
      console.log(data);
      console.log(actions);
      //Lift the state
      setMembership(selectedPlan.title);

      const param: RequestPremiumMembershipSubscription = {
        subscriptionId: data.subscriptionID,
        orderId: data.orderID,
      };
      const response = await adminApi.post<{ message: string }>(
        "/api/membership-plan/membership-subscription",
        param
      );
      if (response.status == 200) {
        navigate(
          `/client/payment/subscription/confirmation?subscriptionId=${data.subscriptionID}`
        );
        toast.success("Transaction completed!");
      } else {
        toast.success("Transaction completed!");
        navigate(`client/dashboard`);
      }
    } catch (error) {
      const axiosError = error as AxiosError<{
        message: string;
      }>;
      toast.error(
        axiosError.response?.data.message ||
          "An error occurred while processing your subscription"
      );
    }
  }, []);

  // ✅ Handle PayPal errors
  const onError = useCallback((err: unknown) => {
    toast.error("An error occurred while processing your payment");
  }, []);
  //@.

  const badge = getPlanBadge(selectedPlan?.title || "");
  return (
    <div className="min-h-screen bg-muted py-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Button onClick={() => navigate(-1)} variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-10 items-start">
          <div className="w-full md:w-1/2">
            {/* Enhanced Plan Summary */}
            <Card className="border border-gray-200 shadow-md rounded-xl bg-white">
              <CardHeader className="space-y-2">
                <div
                  className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full w-fit ${badge.bgClass} ${badge.textClass}`}
                >
                  {badge.icon}
                  {badge.label}
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  {selectedPlan?.title ?? "Membership"}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {/*selectedPlan?.paypalPlanId ?? ""*/}
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-4xl font-bold text-gray-900">
                  {new Intl.NumberFormat("en-PH", {
                    style: "currency",
                    currency: "PHP",
                    minimumFractionDigits: 2,
                  }).format(selectedPlan?.monthlyPrice ?? 0)}
                  <span className="text-sm text-gray-500 font-normal">
                    / year
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedPlan?.features?.map(
                    (feature: string, idx: number) => {
                      let icon = (
                        <ShieldCheck className="w-4 h-4 text-gray-500 mt-0.5" />
                      );
                      if (feature.toLowerCase().includes("discount")) {
                        icon = (
                          <BadgeDollarSign className="w-4 h-4 text-yellow-600 mt-0.5" />
                        );
                      } else if (feature.toLowerCase().includes("badge")) {
                        icon = (
                          <ShieldCheck className="w-4 h-4 text-green-600 mt-0.5" />
                        );
                      } else if (feature.toLowerCase().includes("logo")) {
                        icon = (
                          <Badge className="w-4 h-4 text-blue-600 mt-0.5" />
                        );
                      }

                      return (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-sm text-gray-700"
                        >
                          {icon}
                          {feature}
                        </div>
                      );
                    }
                  )}
                </div>

                <Separator />
                <div className="flex justify-between text-sm font-medium text-gray-800">
                  <span>Total due today</span>
                  <span>
                    {new Intl.NumberFormat("en-PH", {
                      style: "currency",
                      currency: "PHP",
                      minimumFractionDigits: 2,
                    }).format(totalPriceWithTax)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="w-full md:w-1/2">
            {/* PayPal Checkout */}
            <Card className="border border-gray-200 shadow-md rounded-xl bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900">
                  Complete Your Payment
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose your preferred payment method below.
                </p>
              </CardHeader>

              <CardContent className="pt-2 space-y-6">
                {/* Order Summary */}
                <div className="bg-muted rounded-lg px-4 py-3 text-sm text-gray-700 border border-gray-100">
                  <div className="flex justify-between items-center">
                    <span>{selectedPlan?.title ?? "Membership"}</span>
                    <span className="font-medium text-gray-900">
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(selectedPlan?.monthlyPrice ?? 0)}
                    </span>
                  </div>
                  {/* Added Tax Row */}
                  <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                    <span>Tax</span>
                    <span className="text-gray-700">
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalTax)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                    <span>Billing cycle</span>
                    <span>Yearly</span>
                  </div>
                  <Separator className="my-2" />
                  {/* Updated Total */}
                  <div className="flex justify-between items-center text-sm font-bold text-gray-900">
                    <span>Total</span>
                    <span>
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalPriceWithTax)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="w-5 h-5"
                    disabled={!isTermsAndCondition}
                    checked={isTermsAndCondition}
                    onChange={(e) => {
                      setisTermsAndCondition(e.target.checked);
                    }}
                  />{" "}
                  <div>
                    By buying this Membership Plan, you are confirming that you
                    have read, understood, and agreed to{" "}
                    <button
                      className="text-blue-700 underline"
                      onClick={(e) => {
                        e.preventDefault();
                        setisTermsAndConditionsOpen(true);
                      }}
                    >
                      Terms & Conditions
                    </button>{" "}
                    including in membership plan.
                  </div>
                </div>
                {/* Payment Tabs */}
                <Tabs defaultValue="paypal" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="paypal"
                      className="flex items-center gap-2"
                    >
                      <Smartphone className="w-5 h-5 mr-2" /> PayPal
                    </TabsTrigger>
                    <TabsTrigger
                      disabled={true}
                      value="card"
                      className="flex items-center gap-2"
                    >
                      <CreditCard className="w-4 h-4" /> --
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="paypal" className="pt-6">
                    <PayPalScriptProvider options={initialOptions}>
                      <PayPalButtons
                        style={{
                          color: "blue",
                          shape: "rect",
                          label: "subscribe",
                        }}
                        disabled={!isTermsAndCondition}
                        fundingSource={FUNDING.PAYPAL}
                        createSubscription={handlesCreateSubscription}
                        onApprove={handlesOnApprove}
                        onError={onError}
                      />
                    </PayPalScriptProvider>
                    {/* <PayPalScriptProvider options={initialOptions}>
                      <PayPalButtons
                        style={{
                          color: "blue",
                          shape: "rect",
                          label: "subscribe",
                        }}
                        fundingSource={FUNDING.PAYPAL}
                        createSubscription={(data, actions) => {
                          return actions.subscription.create({
                            plan_id: selectedPlan?.paypalPlanId,
                          });
                        }}
                        onApprove={async (data, actions) => {
                          console.log("Subscription approved:", data);
                          const subscriptionId = data.subscriptionID;
                          const details = await actions.subscription?.get();
                          console.log(details, "Paypal details");
                          window.location.href = `/client/payment/success?subscriptionId=${subscriptionId}`;
                        }}
                      />
                    </PayPalScriptProvider>
                    <PayPalScriptProvider options={initialOptions}>
                      <PayPalButtons
                        style={{
                          color: "blue",
                          shape: "rect",
                          label: "buynow",
                        }}
                      />
                    </PayPalScriptProvider>*/}
                  </TabsContent>

                  <TabsContent value="card" className="pt-6 space-y-4">
                    <Input placeholder="Email" type="email" />
                    <Input placeholder="Card Number" />
                    <div className="flex gap-2">
                      <Input placeholder="MM / YY" />
                      <Input placeholder="CVC" />
                    </div>
                    <Input placeholder="Cardholder Name" />
                    <Button className="w-full bg-green-700 text-white hover:bg-gray-800">
                      Pay with Card
                    </Button>
                  </TabsContent>
                </Tabs>

                <Separator />
                <div className="flex flex-col items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span>Payments are secure and encrypted.</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>Powered by</span>
                    <span className="font-semibold text-blue-600">PayPal</span>
                  </div>
                  <p className="mt-2">
                    By proceeding, you agree to our{" "}
                    <span className="underline cursor-pointer">terms</span> and{" "}
                    <span className="underline cursor-pointer">
                      privacy policy
                    </span>
                    .
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        {/* <div className="grid md:grid-cols-2 gap-10">

                </div> */}
        {isTermsAndConditionsOpen && (
          <TermsAndConditionDialog
            isOpen={isTermsAndConditionsOpen}
            onOpenChange={setisTermsAndConditionsOpen}
            moduleName="Membership Plan"
            isAgreed={setisTermsAndCondition}
          />
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
