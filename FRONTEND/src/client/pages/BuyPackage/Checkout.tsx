import {
  ArrowLeft,
  ShieldCheck,
  BadgeDollarSign,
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
  PayPalButtonsComponentProps,
  FUNDING,
} from "@paypal/react-paypal-js";
import { useEffect, useMemo, useState } from "react";
import Features from "./components/Features";
import { adminApi } from "@/services/axiosInstance";
import { AxiosError } from "axios";
import { formatDate } from "@/helpers/dateFormatter";
import { toast } from "sonner";
import { IPackage } from "@/models/adminModels/IPackagePriceMaster";
import { NoteAltOutlined } from "@mui/icons-material";
import {
  PackageCheckoutInvoice,
  SelectedVoucher,
} from "@/models/adminModels/IOrder";
import CouponSelection from "../SinglePurchase/components/CouponSelectionDialog";
import { Label } from "@/components/ui/label";
import { useMutation, useQuery } from "@tanstack/react-query";
import { _adminOrderService } from "@/services/admin/Order/order";
import OrderConfirmationDialog from "./components/OrderConfirmationDialog";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";

const getPlanBadge = (planName?: string) => {
  const cleanName = planName?.trim().toLowerCase();
  switch (cleanName) {
    case "basic":
      return {
        label: "Basic Plan",
        icon: <BadgeDollarSign className="w-4 h-4 text-amber-700" />,
        bgClass: "bg-amber-100",
        textClass: "text-amber-800",
      };
    case "standard":
      return {
        label: "Standard Plan",
        icon: <BadgeDollarSign className="w-4 h-4 text-gray-400" />,
        bgClass: "bg-gray-100",
        textClass: "text-gray-800",
      };
    case "premium":
      return {
        label: "Premium Plan",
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

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedPackage } = location.state || {};
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentTab, setCurrentTab] = useState<"invoice" | "paypal">("invoice");
  const [selectedVoucher, setSelectedVoucher] =
    useState<SelectedVoucher | null>(null);
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);
  const [loadingPromoCode, setLoadingPromoCode] = useState<boolean>(false);
  const [membershipDiscount, setMembershipDiscount] = useState(0);
  const [manualCode, setManualCode] = useState("");
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState(false);
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);

  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const selectedPackageToOrder =
    selectedPackage?.selectedPackageToOrder as IPackage;
  const selectedActivationDate = selectedPackage?.selectedDate;
  console.log(selectedPackageToOrder);
  console.log("Activation Date: ", selectedActivationDate);

  const initialOptions: ReactPayPalScriptOptions = {
    clientId:
      "AUlaiRA1JR109bVhsrWiHaC0yr-KhgkAbgZxx9ZArf5DIG8E6E8l7kA3A7-A1skR6riiHOjMyTuBtfLt",
    components: "buttons",
    intent: "capture", // Important for subscriptions
    vault: false,
    currency: "PHP",
    dataSdkIntegrationSource: "button",
  };

  const styles: PayPalButtonsComponentProps["style"] = {
    shape: "rect",
    layout: "vertical",
  };
  // Precompute total with tax
  const totalPriceWithTax = useMemo(() => {
    const packagePrice = selectedPackageToOrder?.packagePrice ?? 0;
    const taxRate = (selectedPackageToOrder?.vat ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = parseFloat((packagePrice * taxRate).toFixed(2)); // Calculate actual tax amount
    return packagePrice + taxAmount;
  }, [selectedPackageToOrder]);

  const subtotal = useMemo(() => {
    const packagePrice = selectedPackageToOrder?.packagePrice ?? 0;
    const discount =
      selectedPackageToOrder?.packagePrice * (membershipDiscount / 100);
    const coupon =
      selectedVoucher?.discountType == "Percentage"
        ? (membershipDiscount != 0
            ? selectedPackageToOrder?.packagePrice - discount
            : selectedPackageToOrder?.packagePrice) *
          (selectedVoucher?.promoAmount / 100)
        : selectedVoucher?.promoAmount;
    const subtotalAmount = packagePrice - discount - (coupon ?? 0);

    return subtotalAmount < 0 ? 0 : subtotalAmount;
  }, [selectedPackageToOrder, membershipDiscount, selectedVoucher]);

  const totalTax = useMemo(() => {
    const subamount = subtotal;
    const taxRate = (selectedPackageToOrder?.vat ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = selectedPackageToOrder?.packagePrice * taxRate;
    return taxAmount;
  }, [selectedPackageToOrder, membershipDiscount, selectedVoucher]);

  const memberShipDiscountAmount = useMemo(() => {
    return totalPriceWithTax * (membershipDiscount / 100);
  }, [selectedPackageToOrder, membershipDiscount]);

  const couponDiscountAmount = useMemo(() => {
    const subtotalIncludingVat = totalPriceWithTax;

    const memberShipDiscountAmount =
      subtotalIncludingVat * (membershipDiscount / 100);

    // Apply membership discount
    const totalWithMembershipDisc =
      subtotalIncludingVat - memberShipDiscountAmount;

    // Apply voucher discount (%)
    if (selectedVoucher?.discountType == "Percentage") {
      return totalWithMembershipDisc * (selectedVoucher?.promoAmount / 100);
    } else {
      return selectedVoucher?.promoAmount || 0;
    }
  }, [selectedPackageToOrder, membershipDiscount, selectedVoucher]);

  const grandTotal = useMemo(() => {
    let total = 0;

    const subtotalIncludingVat = totalPriceWithTax;

    // Apply membership discount
    total = subtotalIncludingVat - memberShipDiscountAmount;

    // Apply voucher discount (%)
    if (selectedVoucher?.discountType == "Percentage") {
      const couponDiscountAmount = total * (selectedVoucher.promoAmount / 100);
      total = total - couponDiscountAmount;
    }

    // Apply voucher discount (fixed amount)
    if (selectedVoucher?.discountType == "Credits") {
      const couponDiscountAmount = total - selectedVoucher?.promoAmount;
      total = couponDiscountAmount;
    }

    return total < 0 ? 0 : total;
  }, [selectedPackageToOrder, selectedVoucher, membershipDiscount]);

  const badge = getPlanBadge(selectedPackageToOrder?.packageType || "");

  //Checkout
  const HandleCheckoutWithInvoice = () => {
    setIsConfirmationDialogOpen(false);
    setIsLoading(true);

    const packageToOrder: PackageCheckoutInvoice = {
      packageMasterId: selectedPackageToOrder?.packagePriceId,
      activationDate: new Date(selectedActivationDate).toLocaleDateString(
        "en-CA"
      ),
      voucherId: selectedVoucher?.promoCodeId ?? 0,
      voucherCode: selectedVoucher?.code ?? "",
      voucherDiscount: couponDiscountAmount ?? 0,
      membershipDiscountAmount: memberShipDiscountAmount,
      membershipDiscount: membershipDiscount ?? 0,
      vatAmount: totalTax,
      vatRate: selectedPackageToOrder?.vat,
      grandTotal: grandTotal,
    };

    mutation.mutate(packageToOrder);
  };

  const mutation = useMutation({
    mutationFn: _adminOrderService.packageCheckout,
    onMutate: () => {
      setIsLoading(true);
    },
    onSuccess: (response) => {
      console.log("response:" + response);
      navigate(`/client/buy-package/success?invoice_no=${response.invoiceNo}`);
    },
    onError: (error: any) => {
      console.log(error);
      toast.error(`Error occurred: ${error.message}`);
      setIsLoading(false);
    },
  });

  //Promo Code
  const handlePromoCode = (code: string) => {
    promoMutation.mutate(code);
  };

  const promoMutation = useMutation({
    mutationFn: (code: string) => _adminOrderService.applyPromoCode(code),
    onMutate: async () => {
      setLoadingPromoCode(true);
    },
    onSuccess: async (response) => {
      setSelectedVoucher(response);
      setLoadingPromoCode(false);
      // toast.success(`Promo code applied successfully!`);
    },
    onError: (error: any) => {
      setLoadingPromoCode(false);
      toast.error(`${error.message}`);
    },
  });

  const { data: discount, refetch: refetchDiscount } = useQuery({
    queryFn: async () => {
      const response = await _adminOrderService.getMembershipDiscount();
      return response;
    },
    queryKey: ["membershipDiscount"],
    refetchOnWindowFocus: true,
    enabled: true,
  });

  useEffect(() => {
    if (discount) {
      setMembershipDiscount(discount.discount);
    }
  }, [discount]);

  return (
    <div className="min-h-screen bg-muted py-12 px-4 md:px-8">
      {isLoading && (
        <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-75 z-50">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Button onClick={() => navigate(-1)} variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back</span>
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
                  {selectedPackageToOrder?.packageType ?? "Package"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-4xl font-bold text-gray-900">
                  {new Intl.NumberFormat("en-PH", {
                    style: "currency",
                    currency: "PHP",
                    minimumFractionDigits: 2,
                  }).format(selectedPackageToOrder?.packagePrice ?? 0)}
                  {/* <span className="text-sm text-gray-500 font-normal">
                    / month
                  </span> */}
                </div>

                <div className="space-y-3">
                  <Features
                    description={`${
                      selectedPackageToOrder?.noOfMonthValidity
                    } ${
                      selectedPackageToOrder?.noOfMonthValidity > 1
                        ? "Months"
                        : "Month"
                    } validity`}
                  />
                  <Features
                    description={`${selectedPackageToOrder?.jobAdCredits} Job Ad Credits`}
                  />

                  <Features
                    description={`${selectedPackageToOrder?.scoutEmailCredits} Scout Email Credits`}
                  />

                  <Features
                    description={`${selectedPackageToOrder?.bannerAdCredits} Banner Ad Credits`}
                  />

                  <Features
                    description={`${selectedPackageToOrder?.videoAdCredits} Video Ad Credits`}
                  />
                </div>

                <Separator />
                <div className="flex justify-between text-sm font-medium text-gray-800">
                  <span>Activation Date</span>
                  <span>{formatDate(selectedActivationDate)}</span>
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
                <div className="bg-muted rounded-lg px-4 py-3 text-sm text-gray-700 border border-gray-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <span>
                      {selectedPackageToOrder?.packageType ?? "Membership"}
                    </span>
                    <span className="font-medium text-gray-900">
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(selectedPackageToOrder?.packagePrice ?? 0)}
                    </span>
                  </div>

                  {/* Added Tax Row */}
                  <div className="flex justify-between items-center mt-1 text-sm text-gray-700">
                    <span>Tax ({selectedPackageToOrder?.vat}%)</span>
                    <span className="text-gray-700">
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalTax)}
                    </span>
                  </div>

                  <Separator className="my-2" />
                  <div className="flex justify-between items-center text-sm font-bold text-gray-900">
                    <span>SubTotal: </span>
                    <span>
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalPriceWithTax)}
                    </span>
                  </div>

                  {membershipDiscount > 0 && (
                    <div className="flex justify-between items-center mt-1 text-sm text-gray-700">
                      <span>Membership Discount ({membershipDiscount}%)</span>
                      <span className="text-red-600">
                        -{" "}
                        {new Intl.NumberFormat("en-PH", {
                          style: "currency",
                          currency: "PHP",
                          minimumFractionDigits: 2,
                        }).format(
                          totalPriceWithTax * (membershipDiscount / 100)
                        )}
                      </span>
                    </div>
                  )}

                  {selectedVoucher && (
                    <div className="flex justify-between items-center mt-1 text-sm text-gray-700">
                      <span></span>
                      <span className="">
                        {formatToCurrency(
                          totalPriceWithTax - memberShipDiscountAmount,
                          "PHP"
                        )}
                      </span>
                    </div>
                  )}

                  {selectedVoucher && (
                    <div className="flex justify-between items-center mt-1 text-sm text-gray-700">
                      <span>
                        Coupon{" "}
                        {`${
                          selectedVoucher.discountType == "Percentage"
                            ? `(${selectedVoucher.promoAmount}%)`
                            : ""
                        }`}
                      </span>
                      <span className="ml-auto text-red-600">
                        {selectedVoucher.discountType == "Percentage"
                          ? `- ${new Intl.NumberFormat("en-PH", {
                              style: "currency",
                              currency: "PHP",
                              minimumFractionDigits: 2,
                            }).format(couponDiscountAmount)}`
                          : `- ${new Intl.NumberFormat("en-PH", {
                              style: "currency",
                              currency: "PHP",
                              minimumFractionDigits: 2,
                            }).format(selectedVoucher.promoAmount)}`}
                      </span>
                    </div>
                  )}

                  {/* <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                    <span>One-time Paymnet</span>
                  </div> */}
                  <Separator className="my-2" />
                  {/* Updated Total */}
                  <div className="flex justify-between items-center text-sm font-bold text-gray-900">
                    <span>Grand Total:</span>
                    <span>
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(grandTotal)}
                    </span>
                  </div>
                </div>

                {/* <Separator /> */}
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Do you have a promo code?</Label>
                    {selectedVoucher && (
                      <Label
                        className="text-red-600 text-sm cursor-pointer"
                        onClick={() => {
                          setSelectedVoucher(null);
                          setManualCode("");
                        }}
                      >
                        Clear
                      </Label>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      value={selectedVoucher?.code ?? manualCode}
                      onChange={(e) => {
                        if (!selectedVoucher?.code) {
                          setManualCode(e.target.value);
                        }
                      }}
                      placeholder="Enter promo code"
                      readOnly={!!selectedVoucher?.code}
                      className="w-full px-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-800"
                    />

                    <Button
                      type="button"
                      disabled={!!selectedVoucher?.code || loadingPromoCode}
                      className="px-4 py-2 text-sm font-medium tracking-wide bg-slate-800 hover:bg-slate-900 text-white rounded-md"
                      onClick={() => {
                        if (manualCode.trim() === "") {
                          toast.error("Please enter a promo code.");
                          return;
                        }
                        handlePromoCode(manualCode);
                      }}
                    >
                      {loadingPromoCode ? "Applying..." : "Apply"}
                    </Button>
                  </div>
                  <Label className="text-xs text-gray-600">
                    Have a voucher?{" "}
                    <span
                      className="text-blue-800 cursor-pointer"
                      onClick={() => {
                        setIsCouponDialogOpen(true);
                      }}
                    >
                      Select one
                    </span>
                  </Label>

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
                      By buying this Package Plan, you are confirming that you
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
                      including in buying credits.
                    </div>
                  </div>
                </div>
                <Separator />
                {/* selectedPackageToOrder?.packagePrice */}
                {/* Payment Tabs */}
                <Tabs defaultValue="invoice" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="invoice"
                      className="flex items-center gap-2"
                      onClick={() => setCurrentTab("invoice")}
                    >
                      <NoteAltOutlined className="w-5 h-5 mr-2" /> Bank Transfer
                    </TabsTrigger>
                    <TabsTrigger
                      value="paypal"
                      className="flex items-center gap-2"
                      onClick={() => setCurrentTab("paypal")}
                    >
                      <Smartphone className="w-5 h-5 mr-2" /> PayPal
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="invoice" className="pt-6 space-y-4">
                    <Button
                      disabled={!isTermsAndCondition}
                      className="w-full bg-[#0070ba] h-[45px] italic text-white py-5 font-bold text-xl"
                      onClick={() => {
                        setIsConfirmationDialogOpen(true);
                        // HandleCheckoutWithInvoice();
                      }}
                    >
                      {isLoading ? "Processing...." : "Place Order"}
                    </Button>
                  </TabsContent>
                  <TabsContent value="paypal" className="pt-6">
                    <PayPalScriptProvider options={initialOptions}>
                      <PayPalButtons
                        style={{
                          color: "blue",
                          shape: "rect",
                          label: "buynow",
                        }}
                        fundingSource={FUNDING.PAYPAL}
                        createOrder={async (data, actions) => {
                          try {
                            var response = await adminApi.post<{
                              orderId: string;
                            }>("/api/orders/package-plan", {
                              packageMasterId:
                                selectedPackageToOrder?.packagePriceId,
                              activationDate: new Date(
                                selectedActivationDate
                              ).toLocaleDateString("en-CA"),
                              voucherId: selectedVoucher?.promoCodeId ?? 0,
                              voucherCode: selectedVoucher?.code ?? "",
                              voucherDiscount:
                                selectedVoucher?.promoAmount ?? 0,
                              membershipDiscountRate: membershipDiscount,
                              membershipDiscountAmount:
                                totalPriceWithTax * (membershipDiscount / 100),
                            });

                            return response.data.orderId;
                          } catch (error) {
                            const axiosError = error as AxiosError<{
                              message: string;
                            }>;

                            toast.error(axiosError.response?.data.message);
                            return "";
                          }
                        }}
                        onApprove={async (data, actions) => {
                          try {
                            const response = await adminApi.post(
                              "/api/orders/capture-payment",
                              {
                                orderId: data.orderID,
                              }
                            );

                            if (response.status === 200) {
                              console.log(response.data.message);
                              // navigate to success page
                              navigate(
                                `/client/buy-package/success?orderId=${data.orderID}`
                              );
                            }
                            // const capture = await actions?.order?.capture();
                            // console.log(
                            //   "Order approved! Order ID:",
                            //   data.orderID
                            // );
                            // console.log("Payment successful!", capture);
                          } catch (err) {
                            const axiosError = err as AxiosError<{
                              message: string;
                            }>;
                            console.error(err);
                            console.error(
                              "Payment capture failed",
                              axiosError.message
                            );

                            if (axiosError.status == 401) {
                              toast.error("Please verify your account first");
                            }
                          }

                          // const subscriptionId = data.subscriptionID;
                          // window.location.href = `/client/payment/success?subscriptionId=${subscriptionId}`;
                        }}
                      />
                    </PayPalScriptProvider>
                  </TabsContent>
                </Tabs>

                <Separator />
                {currentTab == "paypal" ? (
                  <div className="flex flex-col items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-green-500" />
                      <span>Payments are secure and encrypted.</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>Powered by</span>
                      <span className="font-semibold text-blue-600">
                        PayPal
                      </span>
                    </div>
                    <p className="mt-2">
                      By proceeding, you agree to our{" "}
                      <span className="underline cursor-pointer">terms</span>{" "}
                      and{" "}
                      <span className="underline cursor-pointer">
                        privacy policy
                      </span>
                      .
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </div>
        {/* <div className="grid md:grid-cols-2 gap-10">

              </div> */}
      </div>
      <CouponSelection
        isOpen={isCouponDialogOpen}
        onOpenChange={(open) => setIsCouponDialogOpen(open)}
        limit={0}
        onRemove={(voucher) => {
          setSelectedVoucher(voucher);
          setIsCouponDialogOpen(false);
        }}
      />

      <OrderConfirmationDialog
        isOpen={isConfirmationDialogOpen}
        onOpenChange={setIsConfirmationDialogOpen}
        onConfirm={HandleCheckoutWithInvoice}
      />

      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Packages"
          isAgreed={setisTermsAndCondition}
        />
      )}
    </div>
  );
};

export default Checkout;
