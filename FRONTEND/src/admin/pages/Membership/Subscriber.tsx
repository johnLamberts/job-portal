import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useMemo, useState } from "react";
import AddSubscriberDialog from "./Components/AddSubscriber";
import {
  IPremiumMembersSummary,
  IPremiumMemebersQueryParams,
  IPremiumSubscriberResponse,
} from "@/models/adminModels/IMembership";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _adminMembershipPlan } from "@/services/admin/MembershipPlan/MembershipPlanService";
import moment from "moment";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SearchPremiumMembers from "./Components/SearchPremiumMembers";
import { QueryParams } from "@/models/adminModels/queryparams";
import { useSort } from "@/admin/hooks/useSort";
import { usePagination } from "@/admin/hooks/usePagination";
import { useFilter } from "@/admin/hooks/useFilter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, CircleOff } from "lucide-react";
import { Label } from "@/components/ui/label";
import { _clientMembershipPlan } from "@/services/client/PremiumMembershipService";
import { toast } from "sonner";
import AlertConfirmCancelMembership from "./Components/CancelMembershipDialog";

type props = {};

const Subscriber = (props: props) => {
  const [isPaypalCancelled, setIsPayPalCancelled] = useState(false);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);

  const [isOpenAddSubscriberDialog, setIsOpenAddSubscriberDialog] =
    useState(false);
  const [isOpenCancelSubscriptionDialog, setIsOpenCancelSubscriptionDialog] =
    useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState({
    subscriptionId: "",
    companyName: "",
  });
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<IPremiumMemebersQueryParams>({});
  const [totalItems, settotalItems] = useState<number>(10);
  const { sortBy, setSortBy, sortOrder, setSortOrder, toggleSortOrder } =
    useSort("created_at", "desc");
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(0, 10);
  const { searchTerm, triggerFilter, handleFilter } = useFilter("", () =>
    handlePageChange(0)
  );
  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: page,
    pageSize: pageSize,
    sortBy: sortBy,
    sortOrder: sortOrder,
    searchTerm: searchTerm,
    premiumMembershipSearch: {
      companyName: "",
      membership: undefined,
      startDateFrom: undefined,
      startDateTo: undefined,
      nextBillingCycleFrom: undefined,
      nextBillingCycleTo: undefined,
      badgeStatus: undefined,
      paymentSource: "",
      billingArrangement: "",
    },
  });

  const {
    data,
    refetch: refetchPremiumSubscribers,
    isLoading,
  } = useQuery({
    queryFn: async () => {
      const premium = await _adminMembershipPlan.getPremiumMembershipPlan(
        queryParams
      );
      // console.log("premium", premium);
      return premium;
    },
    queryKey: ["data"],
    refetchOnWindowFocus: false,
    // refetchInterval: 5000,
  });

  const PremiumMembersCountData = useQuery<IPremiumMembersSummary>({
    queryFn: () => _adminMembershipPlan.getPremiumMembersCount(),
    queryKey: ["PremiumMembersCountData"],
    refetchOnWindowFocus: false,
    // refetchInterval: 5000,
  });

  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      page: page + 1, // Increment page by 1 for API
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    }));
  }, [page, pageSize, sortBy, sortOrder, searchTerm]);

  {
    /*const CancelPremiumMembership = (subscriptionId: string) => {
    setLoading(true);
    console.log(subscriptionId);
    _clientMembershipPlan
      .cancelSubscription(subscriptionId)
      .then(() => {
        toast.info(
          "Cancellation requested. Waiting for PayPal confirmation..."
        );
        refetchPremiumSubscribers;
      })
      .catch((error) => {
        toast.error(error);
      })
      .finally(() => {
        setLoading(false);
      });
  };*/
  }

  const SubscribersColumns: ColumnDef<IPremiumSubscriberResponse>[] = [
    {
      accessorKey: "startDate",
      header: () => {
        return <div className="text-start max-w-fit">Start Date</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left max-w-fit">
            {moment(row.original.startDate).format("MMMM DD, YYYY")}
          </div>
        );
      },
    },
    {
      accessorKey: "company",
      header: () => {
        return <div className="text-start max-w-fit">Company Name</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left max-w-fit">{row.original.companyName}</div>
        );
      },
    },
    {
      accessorKey: "membership",
      header: () => {
        return <div className="text-start max-w-fit">Membership</div>;
      },
      cell: ({ row }) => {
        return (
          <div
            className={
              row.original.membershipPlanName == "Silver"
                ? "text-left max-w-fit font-semibold text-gray-500"
                : row.original.membershipPlanName == "Gold"
                ? "text-left max-w-fit font-semibold text-yellow-500"
                : "text-left max-w-fit font-semibold text-amber-700"
            }
          >
            {row.original.membershipPlanName}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: () => {
        return <div className="text-start max-w-fit">Badge Status</div>;
      },
      cell: ({ row }) => {
        // let displayStatus = row.original.status;
        // const expirationDate = moment(row.original.status).startOf("day");
        const premiumMembershipStatus = row.original.status;
        const expirationDate = row.original.nextBillingCycle;
        let statusLabel = "";
        let elementColor = "";
        console.log(
          "=============== You are on Subscriber module ================"
        );
        console.log(expirationDate);
        if (premiumMembershipStatus === "CHANGE_PLAN") {
          statusLabel = "CHANGE_PLAN";
          elementColor = "text-gray-500 font-semibold";
        } else if (premiumMembershipStatus === "CANCELLATION_AUTO_RENEW") {
          if (moment().isAfter(expirationDate)) {
            statusLabel = "EXPIRED";
            elementColor = "text-red-500 font-semibold";
          } else {
            statusLabel = "ACTIVE";
            elementColor = "text-green-700 font-semibold";
          }
        } else if (premiumMembershipStatus === "ACTIVE") {
          if (moment().isAfter(expirationDate)) {
            statusLabel = "EXPIRED";
            elementColor = "text-red-500 font-semibold";
          } else {
            statusLabel = "ACTIVE";
            elementColor = "text-green-700 font-semibold";
          }
        }

        return (
          <div className="text-left max-w-fit">
            <span className={elementColor}>{statusLabel}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "validity",
      header: () => {
        return <div className="text-start max-w-fit">Validity</div>;
      },
      cell: ({ row }) => {
        if (row.original.validity == "1 year") {
          return (
            <div className="text-left max-w-fit">
              {Number(row.original.validity.split(" ")[0]) * 12} Months{" "}
              {/*** 12**/}
            </div>
          );
        } else {
          return (
            <div className="text-left max-w-fit">
              {Number(row.original.validity.split(" ")[0])} Months {/*** 12**/}
            </div>
          );
        }
      },
    },
    {
      accessorKey: "amount",
      header: () => {
        return <div className="text-start max-w-fit">Amount Incl. Tax</div>;
      },
      cell: ({ row }) => (
        <div className="text-left max-w-fit">
          {new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
          }).format(row.original.amount)}
        </div>
      ),
    },
    {
      accessorKey: "subscription_source",
      header: () => {
        return <div className="text-start max-w-fit">Payment Source</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left max-w-fit">
            {row.original.subscriptionSource}
          </div>
        );
      },
    },
    {
      accessorKey: "nextBillingCycle",
      header: ({ column }) => (
        <Label
          className="text-nowrap cursor-pointer font-bold"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("next_billing_time");
            setSortOrder(newSortOrder);
          }}
        >
          Next Billing Cycle
          <ArrowUpDown className="inline-block ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="text-left max-w-fit">
            {moment(row.original.nextBillingCycle).format("MMMM DD, YYYY")}
          </div>
        );
      },
    },
    {
      accessorKey: "billing_arrangement",
      header: () => {
        return <div className="text-start max-w-fit">Billing Arrangement</div>;
      },
      cell: ({ row }) => {
        const subscriptionSource = row.original.subscriptionSource;
        const premiumMembershipStatus = row.original.status;
        const expirationDate = row.original.nextBillingCycle;
        let statusLabel = "";
        let elementColor = "";

        if (subscriptionSource === "Paypal") {
          if (premiumMembershipStatus === "CHANGE_PLAN") {
            statusLabel = "CHANGE_PLAN";
            elementColor = "text-gray-500 font-semibold";
          } else if (premiumMembershipStatus === "CANCELLATION_AUTO_RENEW") {
            statusLabel = "CANCELLED";
            elementColor = "text-gray-500 font-semibold";
          } else if (premiumMembershipStatus === "ACTIVE") {
            if (moment().isAfter(expirationDate)) {
              statusLabel = "EXPIRED";
              elementColor = "text-red-500 font-semibold";
            } else {
              statusLabel = "Active";
              elementColor = "text-blue-500 font-semibold";
            }
          }
        } else if (subscriptionSource === "Manual") {
          statusLabel = "Offline";
          elementColor = "text-yellow-600 font-semibold";
        }

        return (
          <div className="text-left max-w-fit">
            <span className={elementColor}>{statusLabel}</span>
            {/*{row.original.subscriptionSource === "Paypal" &&  displayStatus === "ACTIVE" &&  moment().isAfter(expirationDate) ? (
              <span className="text-green-700 font-semibold">Expired</span>
            ) : row.original.subscriptionSource === "Manual" ? (
              <span className="text-yellow-600 font-semibold">Offline</span>
            ) : displayStatus === "CANCELLED" ||
              (displayStatus === "ACTIVE" &&
                moment().isAfter(expirationDate)) ? (
              <span className="text-gray-500 font-semibold">CANCELLED</span>
            ) : (
              <span className="text-gray-600 font-semibold">
                Renewal Cancelled
              </span>
            )}*/}
            {/* Pending since no data backend */}
            {/* {row.original.billingArrangement} */}
          </div>
        );
      },
    },
    {
      accessorKey: "action",
      header: ({ column }) => (
        <Label className=" text-sm font-bold">Actions</Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="flex justify-between items-center gap-2 max-w-fit">
            {row.original.status === "ACTIVE" &&
            row.original.subscriptionId != null &&
            moment().isAfter(row.original.nextBillingCycle) == false ? (
              <>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      {/* This is sample only */}
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setSelectedSubscription({
                            subscriptionId: row.original.subscriptionId,
                            companyName: row.original.companyName,
                          });
                          handleCheckPaypalSubscription(
                            row.original.subscriptionId
                          );
                        }}
                      >
                        <CircleOff />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Stop</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  className="cursor-not-allowed"
                >
                  <CircleOff />
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  // Count summary based on badge status
  const PremiumMembersSummary = useMemo(() => {
    const gold = PremiumMembersCountData.data?.gold || 0;
    const silver = PremiumMembersCountData.data?.silver || 0;
    const bronze = PremiumMembersCountData.data?.bronze || 0;
    const activeMember = PremiumMembersCountData.data?.activeMember || 0;
    return [gold, silver, bronze, activeMember];
  }, [PremiumMembersCountData.data?.gold]);

  const handleSearchChange = (filters: IPremiumMemebersQueryParams) => {
    setFilters(filters);
    handlePageChange(0);
    setQueryParams((prev) => ({
      ...prev,
      page: 1,
      premiumMembershipSearch: filters,
    }));
  };

  const filterCount = queryParams.premiumMembershipSearch || {};
  const activeFilterCount = Object.values(filterCount).filter(
    (val) => val !== "" && val !== null && val !== undefined
  ).length;

  //Added by Jason
  const mutateCheckPayPalSubscription = useMutation({
    mutationFn: async (subscriptionId: string) =>
      await _clientMembershipPlan.getPayPalSubscriptionStatus(subscriptionId),
    onMutate: () => {
      toast.loading("Processing ...", { id: "loadingResponse" });
    },
    onSuccess: async (data) => {
      if (data !== typeof undefined || data !== "") {
        if (data === false) {
          setIsOpenCancelSubscriptionDialog(true);
        } else {
          toast.info("The auto renewal on PayPal was already cancelled!");
        }
      }
    },
    onError: (error: any) => {
      toast.info(
        "PayPal API is responding slowly at the moment.  Please attempt your request again in a few minutes."
      );
    },
    onSettled: () => {
      toast.dismiss("loadingResponse");
    },
  });

  const queryClient = useQueryClient();
  const mutateCancelSubscription = useMutation({
    onMutate: () => {
      setLoading(true);
      toast.loading("Processing ...", { id: "cancelResponse" });
    },
    mutationFn: (subscriptionId: string) =>
      _clientMembershipPlan.cancelAutoRenew(subscriptionId),
    onSuccess: async (response) => {
      setLoading(false);
      setIsOpenCancelSubscriptionDialog(false);
      await queryClient.invalidateQueries({
        queryKey: ["data"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["PremiumMembersCountData"],
      });
      toast.success("The auto renewal on PayPal was successfully cancelled!");
    },
    onError: (response) => {
      setLoading(false);
      setIsOpenCancelSubscriptionDialog(false);
      toast.success("Something went wrong. Please try again!");
    },
    onSettled: () => {
      toast.dismiss("cancelResponse");
    },
  });
  const handleCancelPaypalAutoRenew = (subscriptionId: string) => {
    mutateCancelSubscription.mutate(subscriptionId);
  };

  const handleCheckPaypalSubscription = (subcriptionId: string) => {
    mutateCheckPayPalSubscription.mutate(subcriptionId);
  };
  console.log(data, "Premium mebership");
  return (
    <div>
      <div className="flex flex-wrap lg:flex-nowrap justify-between items-start gap-4 mb-2">
        {/* Left: Order Summary */}
        <div className="flex flex-col w-full lg:w-1/3">
          <h1 className="text-xl font-semibold ">Premium Members</h1>
          <p className="text-xs text-gray-500 mb-4 ml-3">
            Here are your premium members.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-14">
            {["🥇 Gold", "🥈 Silver", "🥉 Bronze", "Active Members"].map(
              (label, index) => (
                <Card
                  key={label}
                  className=" w-full h-20 hover:scale-103 hover:border-yellow-500 hover:border-[2px] flex flex-col justify-center items-center"
                >
                  <CardHeader className="p-0 mb-2">
                    <CardTitle className="text-[13px] text-center">
                      {label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <h2 className="text-[16px] font-bold text-center">
                      {new Intl.NumberFormat("en-US").format(
                        PremiumMembersSummary[index]
                      )}
                    </h2>
                  </CardContent>
                </Card>
              )
            )}
          </div>
        </div>
        {/* Right: Filter Form */}
        <SearchPremiumMembers onSearchChange={handleSearchChange} />
      </div>

      {isLoading && (
        <div className="flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      )}
      {!isLoading && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <p className="text-black-500 ml-2 font-bold">
              {data?.totalItems} {data?.totalItems === 1 ? "Result" : "Results"}
            </p>

            <div className="flex justify-between items-center text-black-500 mr-2 font-bold">
              <div className="ml-2">
                {activeFilterCount} Filter{" "}
                {activeFilterCount === 1 ? "condition" : "conditions"} selected
              </div>
            </div>
          </div>

          <div className="flex justify-end items-center mb-2">
            <Button
              className="px-4 py-2 text-[11px]"
              onClick={() => {
                setIsOpenAddSubscriberDialog(true);
              }}
            >
              Add Membership
            </Button>
          </div>
          <div className="admin-table-wrapper">
            <div className="admin-table">
              <DataTableAdmin
                data={data?.items || []}
                columns={SubscribersColumns}
                isLoading={isLoading}
                pagination={{
                  pageSize: pageSize || 10,
                  pageIndex: page,
                  pageCount: data?.totalPages || 1,
                  hasNextPage: data?.hasNextPage || false,
                  hasPreviousPage: data?.hasPreviousPage || false,
                }}
                onPageSizeChange={handlePageSizeChange}
                onPageIndexChange={handlePageChange}
                sorting={[{ id: sortBy, desc: sortOrder === "desc" }]}
                pageCount={data?.totalPages ?? 1}
                tableHeight={"h-[calc(100vh-390px)]"}
                onSortingChange={(newSorting) => {
                  if (newSorting.length) {
                    setSortBy(newSorting[0].id);
                    setSortOrder(newSorting[0].desc ? "desc" : "asc");
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
      <AddSubscriberDialog
        isOpen={isOpenAddSubscriberDialog}
        onOpenChange={(open) => {
          setIsOpenAddSubscriberDialog(open);
        }}
        onRemove={() => {
          refetchPremiumSubscribers();
          setIsOpenAddSubscriberDialog(false);
        }}
      />

      <AlertConfirmCancelMembership
        isOpen={isOpenCancelSubscriptionDialog}
        onOpenChange={(open) => {
          setIsOpenCancelSubscriptionDialog(open);
        }}
        onConfirm={() => {
          //console.log(selectedSubscription, "subscription ID");
          handleCancelPaypalAutoRenew(selectedSubscription.subscriptionId);
          //CancelPremiumMembership(selectedSubscription.subscriptionId);
        }}
        CompanyName={selectedSubscription.companyName}
      />

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-75">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
        </div>
      )}
    </div>
  );
};

export default Subscriber;
