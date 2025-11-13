import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Banknote, ShieldCheck, Smartphone } from "lucide-react";
import singlePurchhaseLogo from "@/assets/singlepurchase.png";
import {
  InvoiceOrder,
  PaypalOrder,
  SelectedVoucher,
} from "@/models/adminModels/IOrder";
import { _adminOrderService } from "@/services/admin/Order/order";
import { toast } from "sonner";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  PayPalButtons,
  PayPalScriptProvider,
  ReactPayPalScriptOptions,
  FUNDING,
} from "@paypal/react-paypal-js";
import { adminApi } from "@/services/axiosInstance";
import { AxiosError } from "axios";
import CouponSelection from "./CouponSelectionDialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import OrderConfirmationDialog from "../../BuyPackage/components/OrderConfirmationDialog";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";

const CheckoutSinglePurchase = () => {
  const initialOptions: ReactPayPalScriptOptions = {
    clientId:
      "AUlaiRA1JR109bVhsrWiHaC0yr-KhgkAbgZxx9ZArf5DIG8E6E8l7kA3A7-A1skR6riiHOjMyTuBtfLt",
    components: "buttons",
    intent: "capture",
    vault: true,
    currency: "PHP",
    dataSdkIntegrationSource: "button",
  };
  const navigate = useNavigate();
  const location = useLocation();
  const [currentTab, setCurrentTab] = useState<"invoice" | "paypal">("invoice");
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);
  const [membershipDiscount, setMembershipDiscount] = useState(0);
  const [loadingPromoCode, setLoadingPromoCode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState(false);
  const [manualCode, setManualCode] = useState("");
  const [selectedVoucher, setSelectedVoucher] =
    useState<SelectedVoucher | null>(null);
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);

  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const [checkoutItems, setCheckoutItems] = useState<
    Array<{
      id: string;
      featureCredit: string;
      featureType: string;
      validity: number;
      unitPrice: number;
      vat: number;
      vatAmount: number;
      total: number;
      subtotal: number;
      totalVatAmount: number;
      quantity: number;
    }>
  >(location.state?.checkoutItems || []);

  useEffect(() => {
    if (location.state?.checkoutItems) {
      setCheckoutItems(location.state.checkoutItems);
      setSelectedVoucher(location.state.selectedVoucher || null);
      setIsLoading(false);
    }
    console.log(checkoutItems, "checkoutItems");
    console.log(selectedVoucher);
  }, [location.state?.checkoutItems]);

  // Invoice Checkout
  const handleInvoiceCheckout = (items: Array<any>) => {
    setIsLoading(true);
    const data: InvoiceOrder = {
      cartIds: items.map((item) => item.id),
      voucherId: selectedVoucher?.promoCodeId ?? 0,
      voucherCode: selectedVoucher?.code ?? "",
      voucherDiscount: selectedVoucher?.promoAmount ?? 0,
      membershipDisc: membershipDiscount,
      promoId: selectedVoucher?.promoCodeId ?? 0,
    };

    mutation.mutate(data);
  };
  const mutation = useMutation({
    mutationFn: _adminOrderService.checkoutInvoice,
    onMutate: () => {
      setIsLoading(true);
    },
    onSuccess: (response) => {
      //window.location.href = `/client/single-purchase/success?invoice_no=${response.invoiceNo}`;
      window.location.href = `/client/buy-package/success?invoice_no=${response.invoiceNo}`;
    },
    onError: (error: AxiosError<{ message: string }>) => {
      console.log(error);
      toast.error(`Error occurred: ${error.response?.data.message}`);
      setIsLoading(false);
    },
  });

  //Handle Promo Code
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
      setMembershipDiscount(discount.discount / 100);
    }
  }, [discount]);

  const computedCartItems = useMemo(() => {
    return checkoutItems.map((item) => {
      // const basePrice = item.unitPrice * item.quantity;
      const basePrice = item.unitPrice;

      // const voucherDiscount = selectedVoucher
      //   ? selectedVoucher.discountType === "Percentage"
      //     ? afterMembership * (selectedVoucher.promoAmount / 100)
      //     : selectedVoucher.promoAmount
      //   : 0;

      // const finalSubtotal = afterMembership - voucherDiscount;
      const vatPercentage = item.vat / 100;
      const vatAmount = Math.abs(basePrice * vatPercentage);
      const priceInclVat = item.unitPrice + vatAmount;
      const itemQty = item.quantity;
      // const total = finalSubtotal + vatAmount;
      const subTotal = priceInclVat * itemQty;
      const membershipAmount = subTotal * membershipDiscount;
      // Discount the membership
      const afterMembership = subTotal;
      // membershipDiscount > 0
      //   ? subTotal - subTotal * (membershipDiscount / 100)
      //   : subTotal;

      const total = afterMembership;

      return {
        ...item,
        basePrice,
        vatAmount,
        priceInclVat,
        itemQty,
        subTotal,
        membershipAmount,
        // voucherDiscount,
        total,
      };
    });
  }, [checkoutItems, membershipDiscount, selectedVoucher]);

  const computedSubtotal = useMemo(() => {
    const baseTotal = checkoutItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const afterMembership =
      membershipDiscount > 0
        ? baseTotal - baseTotal * membershipDiscount
        : baseTotal;

    const finalTotal = selectedVoucher
      ? selectedVoucher.discountType === "Percentage"
        ? afterMembership -
          afterMembership * (selectedVoucher.promoAmount / 100)
        : afterMembership - selectedVoucher.promoAmount
      : afterMembership;

    return finalTotal;
  }, [checkoutItems, membershipDiscount, selectedVoucher]);

  const totalTax = useMemo(() => {
    const subamount = computedSubtotal;
    const taxRate =
      checkoutItems.reduce((sum, item) => sum + item.vat, 0) / 100;
    const taxAmount = subamount * taxRate;
    return taxAmount;
  }, [checkoutItems, membershipDiscount, selectedVoucher]);

  const getSubTotal = () => {
    let subtotal = computedCartItems.reduce(
      (sum, item) => sum + item.finalSubtotal,
      0
    );

    return subtotal < 0 ? 0 : subtotal;
  };

  const getVoucherCouponDiscountAmount = () => {
    const MemebershipDiscount = getMembershipDiscountAmount();

    if (selectedVoucher && selectedVoucher.discountType == "Percentage") {
      const voucherDiscountedAmount =
        MemebershipDiscount * (selectedVoucher.promoAmount / 100);
      return voucherDiscountedAmount;
    }

    if (selectedVoucher && selectedVoucher.discountType == "Credits") {
      const voucherDiscountedAmount = selectedVoucher.promoAmount;
      return voucherDiscountedAmount;
    }
    return 0;
  };

  const getMembershipDiscountAmount = () => {
    let total = computedCartItems.reduce((sum, item) => sum + item.total, 0);
    let MembershipDiscount = total * membershipDiscount;
    return MembershipDiscount;
  };

  const getGrandTotal = () => {
    let total = computedCartItems.reduce((sum, item) => sum + item.total, 0);
    const voucherDiscountedAmount = getVoucherCouponDiscountAmount();
    const MembershipDiscount = getMembershipDiscountAmount();
    const grandTotal = total - MembershipDiscount - voucherDiscountedAmount;
    return grandTotal < 0 ? 0 : grandTotal;
  };

  return (
    <div className="min-h-screen bg-muted py-12 px-4 md:px-8 relative">
      {isLoading && (
        <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-75 z-50">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Button onClick={() => navigate(-1)} variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
            Back
          </Button>
        </div>
        <div className="flex flex-col md:flex-row gap-10 items-start">
          <div className="w-full md:w-1/2 max-h-[700px] overflow-y-auto">
            {!isLoading &&
              computedCartItems.map((item, index) => (
                <Card
                  key={index}
                  className="flex flex-col sm:flex-row gap-4 px-4 py-4 border mb-4 shadow-sm rounded-xl"
                >
                  {/* Image */}
                  <div className="w-24 h-24 shrink-0">
                    <img
                      src={singlePurchhaseLogo}
                      alt="single-purchase-logo"
                      className="w-full h-full object-contain rounded"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex flex-col flex-grow justify-between">
                    {/* Info */}
                    <div className="mb-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        {item.featureCredit} {item.featureType} Credit/s
                      </h3>
                      <p className="text-[13px] text-slate-500">
                        Validity:{" "}
                        <span className="text-slate-900">
                          {item.validity} Month
                        </span>
                      </p>
                    </div>

                    {/* Pricing breakdown */}
                    <div className="text-[13px] space-y-1 text-slate-500">
                      <div className="flex justify-between">
                        <span>Base Price:</span>
                        <span className="text-slate-900">
                          {formatToCurrency(item.basePrice, "PHP")}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span>VAT ({item.vat}%):</span>
                        <span className="text-slate-900">
                          {formatToCurrency(item.vatAmount, "PHP")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Price w/ VAT:</span>
                        <span className="text-slate-900">
                          {formatToCurrency(item.priceInclVat, "PHP")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Qty:</span>
                        <span className="text-slate-900">x{item.itemQty}</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span className="text-slate-900">
                          {formatToCurrency(item.subTotal, "PHP")}
                        </span>
                      </div>

                      {/* {membershipDiscount > 0 && (
                        <div className="flex justify-between">
                          <span>Membership Disc. ({membershipDiscount}%):</span>
                          <span className="text-red-600">
                            - {formatToCurrency(item.membershipAmount, "PHP")}
                          </span>
                        </div>
                      )} */}
                      <div className="flex justify-between font-semibold text-sm text-slate-800 mt-1 border-t pt-1">
                        <span>Total:</span>
                        <span>{formatToCurrency(item.total, "PHP")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div className="ml-auto sm:ml-0 flex items-end sm:items-center justify-end sm:justify-between flex-col sm:flex-col gap-2">
                    <span className="font-semibold text-base text-slate-900">
                      {item.quantity}
                    </span>
                  </div>
                </Card>
              ))}
          </div>
          <div className="w-full md:w-1/2">
            <Card className="border border-gray-200 shadow-md rounded-xl bg-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900">
                  Complete Your Payment
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose your preferred payment method below.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="lg:col-span-2 px-4 py-3 rounded-lg  bg-gray-100">
                  <ul className="text-slate-500 font-medium space-y-2">
                    <li className="flex flex-wrap gap-4 text-sm">
                      Total
                      <span className="ml-auto font-semibold text-slate-900">
                        {new Intl.NumberFormat("en-PH", {
                          style: "currency",
                          currency: "PHP",
                          minimumFractionDigits: 2,
                        }).format(
                          computedCartItems.reduce(
                            (sum, item) => sum + item.total,
                            0
                          )
                        )}
                      </span>
                    </li>
                    {membershipDiscount > 0 && (
                      <li className="flex flex-wrap gap-4 text-sm">
                        Membership Disc.({membershipDiscount * 100}%):
                        <span className="ml-auto font-semibold text-red-600">
                          -{" "}
                          {new Intl.NumberFormat("en-PH", {
                            style: "currency",
                            currency: "PHP",
                            minimumFractionDigits: 2,
                          }).format(getMembershipDiscountAmount())}
                        </span>
                      </li>
                    )}

                    {selectedVoucher && (
                      <li className="flex flex-wrap gap-4 text-sm">
                        Coupon{" "}
                        {`${
                          selectedVoucher.discountType == "Percentage"
                            ? `(${selectedVoucher.promoAmount}%)`
                            : ""
                        }`}
                        <span className="ml-auto font-semibold text-red-600">
                          -{" "}
                          {formatToCurrency(
                            getVoucherCouponDiscountAmount(),
                            "PHP"
                          )}
                        </span>
                      </li>
                    )}

                    <Separator />
                    <li className="flex flex-wrap gap-4 text-sm font-semibold text-slate-900">
                      Grand Total
                      <span className="ml-auto">
                        {formatToCurrency(getGrandTotal(), "PHP")}
                      </span>
                    </li>
                  </ul>
                  <div />
                </div>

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
                    By buying this Single Purchase Plan, you are confirming that
                    you have read, understood, and agreed to{" "}
                    <button
                      className="text-blue-700 underline"
                      onClick={() => {
                        setisTermsAndConditionsOpen(true);
                      }}
                    >
                      Terms & Conditions
                    </button>{" "}
                    including in buying credits.
                  </div>
                </div>
                <Separator />

                {/* Payment Tabs */}
                <Tabs defaultValue="invoice" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="invoice"
                      className="flex items-center gap-2"
                      onClick={() => setCurrentTab("invoice")}
                    >
                      <Banknote className="w-5 h-5 mr-2" /> Bank Transfer
                    </TabsTrigger>
                    <TabsTrigger
                      value="paypal"
                      className="flex items-center gap-2"
                      onClick={() => setCurrentTab("paypal")}
                    >
                      <Smartphone className="w-5 h-5 mr-2" /> PayPal
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="invoice" className="pt-6">
                    <Button
                      disabled={!isTermsAndCondition}
                      className="w-full bg-[#0070ba] h-[45px] italic text-white py-5 font-bold text-xl"
                      onClick={() => {
                        setIsConfirmationDialogOpen(true);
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
                          const request: PaypalOrder = {
                            cartIds: checkoutItems.map((item) => item.id),
                            voucherId: selectedVoucher?.promoCodeId ?? 0,
                            voucherCode: selectedVoucher?.code ?? "",
                            voucherDiscount: selectedVoucher?.promoAmount ?? 0,
                            membershipDisc: membershipDiscount,
                            promoId: selectedVoucher?.promoCodeId ?? 0,
                          };

                          try {
                            var response = await adminApi.post(
                              "/api/orders/checkout-paypal",
                              request
                            );
                            console.log(
                              "Created PayPal Order ID:",
                              response.data.orderId
                            );
                            // console.log(response.data.orderId)
                            return response.data.orderId;
                          } catch (error) {
                            console.error(
                              "Failed to create PayPal order:",
                              error
                            );
                            const axiosError = error as AxiosError<{
                              message: string;
                            }>;
                            toast.error(axiosError.response?.data.message);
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
                              // navigate(
                              //   `/client/single-purchase/success?orderId=${data.orderID}`
                              // );
                              navigate(
                                `/client/buy-package/success?orderId=${data.orderID}`
                              );
                            }
                          } catch (err) {
                            const axiosError = err as AxiosError<{
                              message: string;
                            }>;
                            console.error(err);
                            console.error(
                              "Payment capture failed",
                              axiosError.message
                            );
                          }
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
        onConfirm={() => {
          handleInvoiceCheckout(checkoutItems);
        }}
      />

      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Single Purchase"
          isAgreed={setisTermsAndCondition}
        />
      )}
    </div>
  );
};

export default CheckoutSinglePurchase;
