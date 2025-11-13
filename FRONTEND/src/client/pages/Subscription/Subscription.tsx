import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "@tanstack/react-query";
import { _clientMembershipPlan } from "@/services/client/PremiumMembershipService";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import CancelSubscriptionAlertDialog from "./components/CancelSubscriptionDialog";
import CancelSubscriptionAlertDialogForPayPal from "./components/CancelSubscriptionDialogPayPal";
import ChangePlanDialogOpen from "./components/ChangePlanDialogOpen";
import { toast } from "sonner";
import CreditSummary from "./components/CreditSummary";
import {
  Badge,
  BadgeDollarSign,
  History,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { Card, CardDescription } from "@/components/ui/card";
import { CardContent } from "@mui/material";
import { AxiosError } from "axios";
import { MembershipContext } from "@/client/hooks/membershipContext";
import { ISubscriptionPaymentResponse } from "@/models/clientModels/PremiumMembership/IPremiumMembership";

var selectedPlan: any;

export interface MembershipResponse {
  subscriptionId: string | null;
  status: string;
  membershipPlanName: string;
  price: number;
  discount: number;
  startDate: Date;
  expirationDate: Date;
  nextBillingDate: Date;
  paymentMethod: string;
  autoRenew: string;
  paymentList: ISubscriptionPaymentResponse[];
}

const Subscription = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const [currentTab, setCurrentTab] = useState<"premium" | "credits">(
    "credits"
  );
  //Added by Jason
  const { setMembership } = useContext(MembershipContext);

  useEffect(() => {
    if (currentPath.includes("credits")) {
      setCurrentTab("credits");
    }
  }, [currentPath]);

  const [
    isCancelSubscipriptionAlertDialogOpen,
    setIsCancelSubscipriptionAlertDialogOpen,
  ] = useState(false);

  const [
    isCancelSubscipriptionAlertPayPal,
    setIsCancelSubscipriptionAlertPayPal,
  ] = useState(false);

  const [isChangePlanDialogOpen, setIsChangePlanDialogOpen] = useState(false);

  const {
    data: getSubscriptionListData,
    isLoading: isLoadingList,
    error: isErrorList,
    refetch: refetchSubscriptionList,
  } = useQuery<MembershipResponse[]>({
    queryKey: ["getSubscriptionList"],
    queryFn: () => _clientMembershipPlan.getSubscriptionList(),
    refetchOnWindowFocus: false,
  });
  const {
    data: getSubscriptionActive,
    isLoading,
    error,
    refetch: refetchMembershipPlan,
  } = useQuery({
    queryFn: () => _clientMembershipPlan.getSubscriptionActive(),
    queryKey: ["getSubscriptionActive"],
    refetchOnWindowFocus: false,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const getSubscriptionList = Array.isArray(getSubscriptionListData)
    ? getSubscriptionListData
    : [];

  //const getSubscriptionList = getSubscriptionListData ?? [];

  const allSubscriptions = getSubscriptionList.map(
    ({ paymentList, ...rest }) => rest
  );
  /* const allSubscriptions =
    getSubscriptionList?.map(({ paymentList, ...rest }) => rest) || [];*/

  const allPayments =
    getSubscriptionList?.flatMap((sub) =>
      sub.paymentList.map((p) => ({
        ...p,
        membershipPlanName: sub.membershipPlanName,
        subscriptionId: sub.subscriptionId,
      }))
    ) || [];

  const paginatedPayments = allPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(allPayments.length / itemsPerPage);

  const [isCancelling, setIsCancelling] = useState(false);

  //#1. Cancel Manual
  const mutation = useMutation({
    mutationFn: (subscriptionId: string) =>
      _clientMembershipPlan.cancelManualSubscription(subscriptionId),
    onMutate: () => {
      setIsCancelling(true); // start global loading
    },
    onSuccess: async (response) => {
      await pollSubscriptionStatus(response.subscriptionId);
    },
    onError: (error: any) => {
      toast.error(`Error occurred: ${error}`);
      setIsCancelling(false); // stop loading on error
    },
  });

  //#2. Cancel PayPal only
  const mutation2 = useMutation({
    mutationFn: (subscriptionId: string) =>
      _clientMembershipPlan.cancelAutoRenew(subscriptionId),
    onMutate: () => {
      setIsCancelling(true); // start global loading
      //toast.loading("Processing ...", { id: "processing" });
    },
    onSuccess: async (response) => {
      console.log(
        "**************************** You are on Premiumm Membership ***************************"
      );
      console.log(response);
      await pollSubscriptionStatus(response.subscriptionId);
    },
    onError: (error: AxiosError) => {
      //toast.error(`Error occurred: ${error}`);
      setIsCancelling(false); // stop loading on error
    },
    // onSettled: () => {
    // toast.dismiss("processing");
    // },
  });

  //#3. Cancel PayPal and on DB
  const mutation3 = useMutation({
    mutationFn: (subscriptionId: string) =>
      _clientMembershipPlan.cancelPayPalSubscription(subscriptionId),
    onMutate: () => {
      setIsCancelling(true); // start global loading
      toast.loading("Processing ...", { id: "processing" });
    },
    onSuccess: async (response) => {
      console.log("response", response);
      await pollSubscriptionStatus(response.subscriptionId);
      toast.success("processing");
    },
    onError: (error: AxiosError) => {
      toast.error(`Error occurred: ${error}`);
      setIsCancelling(false); // stop loading on error
    },
    onSettled: () => {
      toast.dismiss("processing");
    },
  });

  const pollSubscriptionStatus = async (subscriptionId: string) => {
    const maxRetries = 10;
    let retries = 0;
    const interval = 3000; // 3 seconds

    return new Promise<void>((resolve, reject) => {
      const timer = setInterval(async () => {
        try {
          const latestDetails =
            await _clientMembershipPlan.getSubscriptionDetails(subscriptionId);
          const status = latestDetails.status?.toLowerCase();
          console.log(`GetSubscription Status: ${status}`);

          if (status !== "active") {
            clearInterval(timer);
            setIsCancelling(false);
            setMembership("Undefined");
            toast.success("Successfully stopped auto renewal of subscription.");
            refetchMembershipPlan();
            refetchSubscriptionList();
            resolve();
          } else if (retries >= maxRetries) {
            clearInterval(timer);
            setIsCancelling(false);
            toast.error("Cancellation timeout. Please refresh.");
            reject(new Error("Timeout"));
          }

          retries++;
        } catch (error) {
          clearInterval(timer);
          setIsCancelling(false);
          reject(error);
        }
      }, interval);
    });
  };

  const handleCancelSubscription = (SubscriptionId: string) => {
    mutation.mutate(SubscriptionId);
  };
  const handleCancelPayPalSubscription = (SubscriptionId: string) => {
    // console.log("Cancel Subscription", SubscriptionId);
    mutation2.mutate(SubscriptionId);
  };
  const handleChangeSubscription = (SubscriptionId: string) => {
    // console.log("Cancel Subscription", SubscriptionId);
    selectedPlan = getSubscriptionActive?.[0]?.membershipPlanName;
    setMembership(selectedPlan);
    navigate(`/client/premium-membership`);
    //mutation3.mutate(SubscriptionId);
  };

  const statusMembership =
    getSubscriptionActive?.[0]?.status?.toLocaleLowerCase();
  const paymentMethod =
    getSubscriptionActive?.[0]?.paymentMethod?.toLocaleLowerCase();
  const isAutoRenew =
    getSubscriptionActive?.[0]?.autoRenew?.toLocaleLowerCase();

  console.log(`Payuument method used was: ${paymentMethod}`);
  console.log(isAutoRenew);

  const renderButton = (statusMembership: string, paymentMethod: string) => {
    switch (statusMembership) {
      case "cancelled":
      case "expired":
        return (
          <Button
            size={"sm"}
            className="bg-[#0070ba] text-white"
            onClick={() => navigate("/client/premium-membership")}
          >
            Subscribe
          </Button>
        );
      case "suspended":
        return (
          <Button
            size={"sm"}
            className="bg-[#0070ba] text-white"
            onClick={() => {}}
          >
            Resume Subscription
          </Button>
        );
      case "active":
        switch (paymentMethod) {
          case "manual":
            // Return something for manual payment
            return (
              <Button
                size={"sm"}
                className="bg-[#ba0000] text-white"
                onClick={() => setIsCancelSubscipriptionAlertDialogOpen(true)}
                disabled={isCancelling}
              >
                {isCancelling ? "Cancelling..." : "Cancel"}
              </Button>
            );
          case "paypal":
            // Return something for PayPal payment
            return (
              <>
                {isAutoRenew === "yes" ? (
                  <div className="flex justify-between">
                    <Button
                      size={"sm"}
                      className="bg-[#ba0000] text-white"
                      onClick={() => setIsCancelSubscipriptionAlertPayPal(true)}
                      disabled={false}
                    >
                      {isCancelling ? "Cancelling..." : "Cancel"}
                    </Button>
                    <Button
                      size={"sm"}
                      onClick={() => setIsChangePlanDialogOpen(true)}
                    >
                      Change Plan
                    </Button>
                  </div>
                ) : (
                  <div className="flex justify-start">
                    <Button
                      size={"sm"}
                      onClick={() => setIsChangePlanDialogOpen(true)}
                    >
                      Change Plan
                    </Button>
                  </div>
                )}
              </>
            );
          default:
            return null;
        }
      default:
        return null;
    }
  };

  return (
    <>
      {/* {getSubscriptionList.length === 0 ? (
        <p>No subscriptions found.</p>
      ) : ( */}
      <div className="px-7 pt-4">
        <div className="px-5 flex justify-between items-center">
          <h2 className="text-xl font-semibold mb-6">Credits & Membership</h2>
          <div>
            <div className="flex justify-end gap-x-5 ">
              <Button
                size={"sm"}
                variant={"outline"}
                onClick={() => navigate("/client/orders")}
                className="border border-primary "
              >
                <ReceiptText /> View Orders
              </Button>
              <Button
                size={"sm"}
                variant={"outline"}
                onClick={() => navigate("/client/subscriptions/credit-history")}
                className="border border-primary "
              >
                <History /> View Credit Consumption History
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="credits" value={currentTab} className="w-full px-4">
          <TabsList className="grid w-full md: grid-cols-2 bg-emerald-800 p-0">
            <TabsTrigger
              value="credits"
              onClick={(e) => setCurrentTab("credits")}
              className="bg-emerald-800 text-white data-[state=active]:border-[3px] data-[state=active]:border-emerald-900 data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:bg-emerald-100"
            >
              My Credits
            </TabsTrigger>
            <TabsTrigger
              value="premium"
              onClick={(e) => setCurrentTab("premium")}
              className="bg-emerald-800 text-white data-[state=active]:border-[3px] data-[state=active]:border-emerald-900 data-[state=active]:text-foreground  data-[state=active]:shadow-none data-[state=active]:bg-emerald-100"
            >
              Premium Membership Subscription
            </TabsTrigger>
          </TabsList>

          <TabsContent value="credits">
            <CreditSummary />
          </TabsContent>
          <TabsContent value="premium">
            <div className="flex flex-col md:flex-row gap-4 px-4">
              <div className="flex-[1]">
                <h2 className="mb-3 text-xl font-bold text-green-800 uppercase">
                  My Membership
                </h2>
                <div>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-6">
                        <div className="flex justify-center items-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <>
                      {getSubscriptionActive?.[0]?.status == undefined ? (
                        <Card>
                          <CardContent className="pt-6">
                            <div className="flex flex-col gap-y-3">
                              <div className="space-y-1">
                                <CardDescription className="text-center text-4xl text-sky-700 font-semibold">
                                  Be a Premium Member
                                </CardDescription>
                                <CardDescription className="text-center text-base">
                                  Upgrade your account to enjoy exclusive
                                  discounts and benefits
                                </CardDescription>
                              </div>

                              <div className="flex justify-center gap-x-8 items-center">
                                <div className="flex flex-col gap-y-2 justify-center items-center">
                                  <div className="text-[#6d4c41] text-4xl">
                                    🥉
                                  </div>
                                  <p className="text-2xl font-semibold">
                                    Bronze
                                  </p>
                                </div>
                                <div className="flex flex-col gap-y-2 justify-center items-center">
                                  <div className="text-[#c0c0c0] text-4xl">
                                    🥈
                                  </div>
                                  <p className="text-2xl font-semibold">
                                    Silver
                                  </p>
                                </div>
                                <div className="flex flex-col gap-y-2 justify-center items-center">
                                  <div className="text-[#ffd700] text-4xl">
                                    🥇
                                  </div>
                                  <p className="text-2xl font-semibold">Gold</p>
                                </div>
                              </div>

                              <div className="px-4 space-y-3">
                                <div className="flex gap-x-3 items-center">
                                  <ShieldCheck className="text-green-700" />
                                  <CardDescription className="text-lg">
                                    Member Badge
                                  </CardDescription>
                                </div>
                                <div className="flex gap-x-3 items-center">
                                  <BadgeDollarSign className="text-yellow-700" />
                                  <CardDescription className="text-lg">
                                    Discounts on all packages
                                  </CardDescription>
                                </div>
                                <div className="flex gap-x-3 items-center">
                                  <Badge className="text-blue-700" />
                                  <CardDescription className="text-lg">
                                    Featured logo on the homepage
                                  </CardDescription>
                                </div>

                                <div className="flex justify-end">
                                  <Link
                                    to={"/client/premium-membership"}
                                    // target="_blank"
                                  >
                                    <Button
                                      className="bg-sky-700 text-white"
                                      size={"sm"}
                                    >
                                      Subscibe
                                    </Button>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ) : (
                        <Table className="w-full border border-gray-200">
                          <TableBody>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Membership Status
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                <span
                                  className={`px-2 py-1 rounded text-sm font-medium ${
                                    status === "cancelled"
                                      ? "bg-gray-200 text-gray-500"
                                      : status === "suspended" ||
                                        status === "expired"
                                      ? "bg-red-100 text-red-500"
                                      : status === "active"
                                      ? "bg-green-100 text-green-500"
                                      : "bg-gray-100 text-gray-500"
                                  }`}
                                >
                                  {getSubscriptionActive?.[0]?.status ?? "N/A"}
                                </span>
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Membership Class
                              </TableCell>
                              <TableCell
                                className={`px-4 py-3 font-semibold ${
                                  getSubscriptionActive?.[0]
                                    ?.membershipPlanName === "Gold"
                                    ? "text-yellow-700"
                                    : getSubscriptionActive?.[0]
                                        ?.membershipPlanName === "Silver"
                                    ? "text-gray-700"
                                    : getSubscriptionActive?.[0]
                                        ?.membershipPlanName === "Bronze"
                                    ? "text-amber-700"
                                    : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {getSubscriptionActive?.[0]
                                  ?.membershipPlanName ?? "N/A"}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Auto Renew
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                {getSubscriptionActive?.[0]?.autoRenew}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Membership Perks & Discount
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                {getSubscriptionActive?.[0]?.discount
                                  ? `${getSubscriptionActive?.[0]?.discount}%`
                                  : "N/A"}
                              </TableCell>
                            </TableRow>

                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Start Date
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                {getSubscriptionActive?.[0]?.startDate
                                  ? new Date(
                                      getSubscriptionActive?.[0]?.startDate
                                    ).toLocaleDateString("en-US", {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    })
                                  : "N/A"}
                              </TableCell>
                            </TableRow>
                            {(status === "cancelled" ||
                              status === "suspended" ||
                              getSubscriptionActive?.[0]?.paymentMethod ===
                                "Manual") && (
                              <TableRow>
                                <TableCell className="font-medium px-4 py-3">
                                  Expiration Date
                                </TableCell>
                                <TableCell className="px-4 py-3">
                                  {getSubscriptionActive?.[0]?.expirationDate
                                    ? new Date(
                                        getSubscriptionActive?.[0]?.expirationDate
                                      ).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                      })
                                    : "N/A"}
                                </TableCell>
                              </TableRow>
                            )}
                            {status !== "cancelled" &&
                              status !== "suspended" && (
                                <TableRow>
                                  <TableCell className="font-medium px-4 py-3">
                                    Next Billing Date
                                  </TableCell>
                                  <TableCell className="px-4 py-3">
                                    {getSubscriptionActive?.[0]
                                      ?.paymentMethod === "Manual"
                                      ? "N/A"
                                      : getSubscriptionActive?.[0]?.autoRenew ==
                                        "Yes"
                                      ? getSubscriptionActive?.[0]
                                          ?.nextBillingDate
                                        ? new Date(
                                            getSubscriptionActive?.[0]?.nextBillingDate
                                          ).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                          })
                                        : "N/A"
                                      : "N/A"}
                                  </TableCell>
                                </TableRow>
                              )}

                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Payment Method
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                {getSubscriptionActive?.[0]?.paymentMethod ??
                                  "N/A"}
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Membership Fee
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                {new Intl.NumberFormat("en-PH", {
                                  style: "currency",
                                  currency: "PHP",
                                  minimumFractionDigits: 2,
                                }).format(
                                  getSubscriptionActive?.[0]?.price ?? 0
                                )}{" "}
                                / Yearly
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Terms
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                12 months
                              </TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-medium px-4 py-3">
                                Actions
                              </TableCell>
                              <TableCell className="px-4 py-3">
                                {renderButton(statusMembership, paymentMethod)}
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="flex-[2]">
                <h2 className="mb-3 text-xl font-bold text-green-800 uppercase">
                  Membership Transaction
                </h2>
                <Table className="border border-gray-200">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference No.</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Currency</TableHead>
                      <TableHead>Total (Incl. VAT)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-6">
                          <div className="flex justify-center items-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      <>
                        {allSubscriptions.length > 0 ? (
                          allSubscriptions.map((payment) => (
                            <TableRow key={payment.subscriptionId}>
                              <TableCell className="font-medium text-blue-600">
                                {payment.subscriptionId ?? "N/A"}
                              </TableCell>
                              <TableCell>
                                {payment.startDate
                                  ? new Date(
                                      payment.startDate
                                    ).toLocaleDateString("en-US", {
                                      year: "numeric",
                                      month: "long",
                                      day: "numeric",
                                    })
                                  : "N/A"}
                              </TableCell>
                              <TableCell>
                                {payment.status?.toLocaleUpperCase() ?? "N/A"}
                              </TableCell>
                              <TableCell>
                                PHP {/*payment.currency ?? "N/A"*/}
                              </TableCell>
                              <TableCell className="text-right">
                                {payment.price !== null
                                  ? new Intl.NumberFormat("en-PH", {
                                      style: "currency",
                                      currency: payment.currency ?? "PHP",
                                    }).format(payment.price)
                                  : "N/A"}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-6">
                              No payments found.
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    )}
                  </TableBody>
                </Table>
                <div className="flex w-full justify-end mt-4">
                  <div className="inline-flex">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage > 1)
                                setCurrentPage(currentPage - 1);
                            }}
                            className={
                              currentPage === 1
                                ? "pointer-events-none opacity-50"
                                : ""
                            }
                          />
                        </PaginationItem>

                        {Array.from({ length: totalPages }, (_, index) => (
                          <PaginationItem key={index}>
                            <PaginationLink
                              href="#"
                              isActive={currentPage === index + 1}
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(index + 1);
                              }}
                            >
                              {index + 1}
                            </PaginationLink>
                          </PaginationItem>
                        ))}

                        {totalPages > 5 && currentPage < totalPages - 2 && (
                          <PaginationItem>
                            <PaginationEllipsis />
                          </PaginationItem>
                        )}

                        <PaginationItem>
                          <PaginationNext
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              if (currentPage < totalPages)
                                setCurrentPage(currentPage + 1);
                            }}
                            className={
                              currentPage === totalPages
                                ? "pointer-events-none opacity-50"
                                : ""
                            }
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <CancelSubscriptionAlertDialog
          isOpen={isCancelSubscipriptionAlertDialogOpen}
          onOpenChange={(open) => {
            setIsCancelSubscipriptionAlertDialogOpen(open);
          }}
          onRemove={() => {
            if (getSubscriptionActive?.[0]?.subscriptionId) {
              handleCancelSubscription(
                getSubscriptionActive?.[0]?.subscriptionId
              );
            }
            setIsCancelSubscipriptionAlertDialogOpen(false);
          }}
        />

        <CancelSubscriptionAlertDialogForPayPal
          isOpen={isCancelSubscipriptionAlertPayPal}
          onOpenChange={(open) => {
            setIsCancelSubscipriptionAlertPayPal(open);
          }}
          onRemove={() => {
            if (getSubscriptionActive?.[0]?.subscriptionId) {
              handleCancelPayPalSubscription(
                getSubscriptionActive?.[0]?.subscriptionId
              );
            }
            setIsCancelSubscipriptionAlertPayPal(false);
          }}
        />

        <ChangePlanDialogOpen
          isOpen={isChangePlanDialogOpen}
          onOpenChange={(open) => {
            setIsChangePlanDialogOpen(open);
          }}
          onRemove={() => {
            if (getSubscriptionActive?.[0]?.subscriptionId) {
              handleChangeSubscription(
                getSubscriptionActive?.[0]?.subscriptionId
              );
            }
            setIsChangePlanDialogOpen(false);
          }}
        />

        {isCancelling && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-75">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
          </div>
        )}
      </div>
      {/* )} */}
    </>
  );
};

export default Subscription;
