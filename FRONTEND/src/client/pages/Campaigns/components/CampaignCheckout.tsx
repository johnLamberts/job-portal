import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { adminApi } from "@/services/axiosInstance";
import {
  PayPalScriptProvider,
  PayPalButtons,
  FUNDING,
  ReactPayPalScriptOptions,
  PayPalButtonsComponentProps,
} from "@paypal/react-paypal-js";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AxiosError } from "axios";
import { formatDate } from "@/helpers/dateFormatter";
import { ArrowLeft, ShieldCheck, Smartphone } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import Features from "../../BuyPackage/components/Features";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { IPackage } from "@/models/adminModels/ISpecialCampaign";
import { Badge } from "@/components/ui/badge";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { NoteAltOutlined } from "@mui/icons-material";
import OrderConfirmationDialog from "../../BuyPackage/components/OrderConfirmationDialog";
import { IOrderSpecialCampaignRequest } from "@/models/adminModels/IOrder";
import { useMutation, useQuery } from "@tanstack/react-query";
import { orderCampaignItemViaInvoice } from "@/services/admin/SpecialCampaign/Special-Campaign-service";
import { _adminOrderService } from "@/services/admin/Order/order";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";

type Props = {};

const CampaignCheckout = (props: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [membershipDiscount, setMembershipDiscount] = useState(10);
  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { selectedPackage } = location.state || {};
  const [isTermsAndCondition, setisTermsAndCondition] =
    useState<boolean>(false);

  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const selectedCampaignToOrder =
    selectedPackage?.selectedCampaignItem as IPackage;
  const selectedActivationDate = selectedPackage?.selectedDate;
  console.log("Activation Date: ", selectedActivationDate);

  const initialOptions: ReactPayPalScriptOptions = {
    clientId:
      "AUlaiRA1JR109bVhsrWiHaC0yr-KhgkAbgZxx9ZArf5DIG8E6E8l7kA3A7-A1skR6riiHOjMyTuBtfLt",
    components: "buttons",
    intent: "capture",
    vault: false,
    currency: "PHP",
    dataSdkIntegrationSource: "button",
  };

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

  const styles: PayPalButtonsComponentProps["style"] = {
    shape: "rect",
    layout: "vertical",
  };
  // Precompute total with tax
  const totalPriceWithTax = useMemo(() => {
    const packagePrice = selectedCampaignToOrder?.originalPrice ?? 0;
    const taxRate = (selectedCampaignToOrder?.vat ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = parseFloat((packagePrice * taxRate).toFixed(2)); // Calculate actual tax amount
    return packagePrice + taxAmount;
  }, [selectedCampaignToOrder]);

  const totalTaxBasedPrice = useMemo(() => {
    const packagePrice = selectedCampaignToOrder?.originalPrice ?? 0;
    const taxRate = (selectedCampaignToOrder?.vat ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = parseFloat((packagePrice * taxRate).toFixed(2)); // Calculate actual tax amount
    return taxAmount;
  }, [selectedCampaignToOrder]);

  const totalTaxNewPrice = useMemo(() => {
    const packagePrice = selectedCampaignToOrder?.newPrice ?? 0;
    const taxRate = (selectedCampaignToOrder?.vat ?? 0) / 100; // Convert 12 to 0.12
    const taxAmount = parseFloat((packagePrice * taxRate).toFixed(2)); // Calculate actual tax amount
    return taxAmount;
  }, [selectedCampaignToOrder]);

  const membershipDiscountAmount = useMemo(() => {
    const discountAmount =
      (selectedCampaignToOrder?.newPrice + totalTaxNewPrice) *
      (membershipDiscount / 100);
    return discountAmount;
  }, [selectedCampaignToOrder?.newPrice, membershipDiscount]);

  const grandTotal = useMemo(() => {
    const total =
      selectedCampaignToOrder?.newPrice +
      totalTaxNewPrice -
      membershipDiscountAmount;

    return total;
  }, [selectedCampaignToOrder, discount, membershipDiscount]);

  const handleOrderViaInvoiceMutation = useMutation({
    mutationFn: orderCampaignItemViaInvoice,
    onMutate: () => {
      setIsLoading(true);
    },
    onSuccess: (data) => {
      navigate(`/client/buy-package/success?invoice_no=${data.invoiceNumber}`);
    },
    onError: (error: any) => {
      console.log(error);
      toast.error(`Error occurred: ${error.message}`);
      setIsLoading(false);
    },
  });

  const handleOrderViaInvoice = () => {
    setIsConfirmationDialogOpen(false);
    if (selectedCampaignToOrder?.specialCampaignId) {
      const campaignItemToCheckout: IOrderSpecialCampaignRequest = {
        specialCampaignId: selectedCampaignToOrder?.specialCampaignId,
        activationDate: new Date(selectedActivationDate).toLocaleDateString(
          "en-CA"
        ),
        membershipDiscount: membershipDiscountAmount,
        membershipDiscountRate: membershipDiscount,
        vatAmount: totalTaxNewPrice,
        vatRate: selectedCampaignToOrder?.vat,
        grantTotal: grandTotal,
      };
      handleOrderViaInvoiceMutation.mutate(campaignItemToCheckout);
    }
  };
  console.log(
    selectedCampaignToOrder?.newPrice,
    totalTaxBasedPrice,
    membershipDiscount,
    membershipDiscountAmount,
    "WAHHHHH"
  );

  return (
    <div className="min-h-screen bg-muted py-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Button onClick={() => navigate(-1)} variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <span className="text-sm font-medium">Back</span>
        </div>

        <div className="flex flex-col md:flex-row gap-10 items-start">
          <div className="w-full md:w-1/2">
            {/* Enhanced Plan Summary */}
            <Card className="border border-gray-200 shadow-md rounded-xl bg-white">
              <CardHeader className="space-y-2">
                <div className="flex md:flex-row md:justify-between flex-col items-start  gap-2">
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {selectedCampaignToOrder?.promoTitle ?? "NA"}
                  </CardTitle>
                  {selectedCampaignToOrder?.discount != 0 && (
                    <Badge className="bg-orange-600 hover:bg-orange-700 text-white text-xs p-2">
                      Save {selectedCampaignToOrder?.discount}%
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex md:flex-row md:justify-between md:items-end flex-col  gap-2">
                  <p className="text-4xl font-bold text-gray-900">
                    {new Intl.NumberFormat("en-PH", {
                      style: "currency",
                      currency: "PHP",
                      minimumFractionDigits: 2,
                    }).format(selectedCampaignToOrder?.newPrice ?? 0)}
                    {/* <span className="text-sm text-gray-500 font-normal">
                / month
              </span> */}
                  </p>
                  <CardDescription className="text-sm text-muted-foreground line-through">
                    {formatToCurrency(
                      selectedCampaignToOrder?.originalPrice,
                      "PHP"
                    )}
                  </CardDescription>
                </div>

                <div className="space-y-3">
                  {selectedCampaignToOrder?.sellingPoints.map(
                    (sellingPoint, index) => (
                      <Features description={`${sellingPoint}`} key={index} />
                    )
                  )}
                  {selectedCampaignToOrder?.jobAdCredits !== 0 && (
                    <Features
                      description={`${selectedCampaignToOrder?.jobAdCredits} Job Ad Credits`}
                    />
                  )}
                  {/* <Features
                    description={`${selectedCampaignToOrder?.jobAdCredits} Job Ad Credits`}
                  /> */}
                  {selectedCampaignToOrder?.scoutEmailCredits !== 0 && (
                    <Features
                      description={`${selectedCampaignToOrder?.scoutEmailCredits} Scout Email Credits`}
                    />
                  )}
                  {/* <Features
                    description={`${selectedCampaignToOrder?.scoutEmailCredits} Scout Email Credits`}
                  /> */}
                  {selectedCampaignToOrder?.videoAdCredits !== 0 && (
                    <Features
                      description={`${selectedCampaignToOrder?.bannerAdCredits} Banner Ad Credits`}
                    />
                  )}
                  {/* <Features
                    description={`${selectedCampaignToOrder?.bannerAdCredits} Banner Ad Credits`}
                  /> */}
                  {selectedCampaignToOrder?.videoAdCredits !== 0 && (
                    <Features
                      description={`${selectedCampaignToOrder?.videoAdCredits} Video Ad Credits`}
                    />
                  )}
                  {/* <Features
                    description={`${selectedCampaignToOrder?.videoAdCredits} Video Ad Credits`}
                  /> */}
                </div>

                <Separator />
                <div className="flex justify-between text-sm font-medium text-gray-800">
                  <span>Activation Date</span>
                  <span>{formatDate(selectedActivationDate)}</span>
                </div>

                <div className="flex justify-between text-sm font-medium text-gray-800">
                  <span>Total due today</span>
                  <span>
                    {new Intl.NumberFormat("en-PH", {
                      style: "currency",
                      currency: "PHP",
                      minimumFractionDigits: 2,
                    }).format(grandTotal)}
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
                <div className="bg-muted rounded-lg px-4 py-3 text-sm text-gray-700 border border-gray-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Original Price</span>
                    <span className="font-medium text-gray-900">
                      {formatToCurrency(
                        selectedCampaignToOrder?.originalPrice,
                        "PHP"
                      )}
                    </span>
                  </div>

                  {/* Added Vat Row */}
                  <div className="flex justify-between items-center mt-1 text-sm ">
                    <span>VAT({selectedCampaignToOrder?.vat}%)</span>
                    <span className="font-medium text-gray-900">
                      {/* Added Tax Row */}
                      {/* {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalTaxBasedPrice)} */}
                      {formatToCurrency(totalTaxBasedPrice, "PHP")}
                    </span>
                  </div>

                  {/* base price with tax */}
                  <div className="flex justify-between items-center mt-1 text-sm ">
                    <span>Original Price with VAT</span>
                    <span className="font-medium text-gray-900">
                      {/* Added Tax Row */}
                      {/* {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalTaxBasedPrice)} */}
                      {formatToCurrency(totalPriceWithTax, "PHP")}
                    </span>
                  </div>

                  {/* New price */}
                  <div className="flex justify-between items-center">
                    <span>New Price with VAT</span>
                    <span className="font-medium text-gray-900">
                      {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(
                        (selectedCampaignToOrder?.newPrice ?? 0) +
                          totalTaxNewPrice
                      )}
                    </span>
                  </div>

                  {membershipDiscount > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Membership Disc.({membershipDiscount}%)</span>
                      <span className="font-medium text-red-700">
                        {formatToCurrency(membershipDiscountAmount, "PHP")}
                      </span>
                    </div>
                  )}

                  <Separator className="my-2" />
                  {/* Updated Total */}
                  <div className="flex justify-between items-center text-sm font-bold text-gray-900">
                    <span>Total</span>
                    <span>
                      {/* {new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(totalPriceWithTax)} */}
                      {formatToCurrency(grandTotal, "PHP")}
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
                    By buying this Campaign Plan, you are confirming that you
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
                    including{" "}
                    in buying credits.
                  </div>
                </div>
                {/* Payment Tabs */}
                <Tabs defaultValue="paypal" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="invoice"
                      className="flex items-center gap-2"
                    >
                      <NoteAltOutlined className="w-5 h-5 mr-2" /> Bank Transfer
                    </TabsTrigger>
                    <TabsTrigger
                      value="paypal"
                      className="flex items-center gap-2"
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
                            }>("/api/orders/campaign-package", {
                              specialCampaignId:
                                selectedCampaignToOrder?.specialCampaignId,
                              activationDate: selectedActivationDate,
                            });

                            return response.data.orderId;
                          } catch (error) {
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
                          }

                          // const subscriptionId = data.subscriptionID;
                          // window.location.href = `/client/payment/success?subscriptionId=${subscriptionId}`;
                        }}
                      />
                    </PayPalScriptProvider>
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
      </div>

      <OrderConfirmationDialog
        isOpen={isConfirmationDialogOpen}
        onOpenChange={setIsConfirmationDialogOpen}
        onConfirm={handleOrderViaInvoice}
      />

      {isTermsAndConditionsOpen && (
        <TermsAndConditionDialog
          isOpen={isTermsAndConditionsOpen}
          onOpenChange={setisTermsAndConditionsOpen}
          moduleName="Campaign"
          isAgreed={setisTermsAndCondition}
        />
      )}
    </div>
  );
};

export default CampaignCheckout;
