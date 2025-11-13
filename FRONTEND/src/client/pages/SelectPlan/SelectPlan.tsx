import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  BriefcaseBusiness,
  CalendarCheck2,
  ClockAlertIcon,
  Mail,
  Package,
  PackageCheck,
  PackageOpen,
  ScrollText,
  ShoppingBag,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";

import UnverifiedAccountAlert from "./components/UnverifiedAccountAlert";

import BuyFreeTrialDialog from "./components/BuyFreeTrialDialog";
import { Link, useNavigate } from "react-router-dom";
import BuySubscriptionDialog from "./components/BuySubscriptionDialog";
import BuySinglePurchaseDialog from "./components/BuySinglePurchaseDialog";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  activateFreeTrial,
  getFreeTrialCustomizedPackage,
} from "@/services/admin/CreditAuthorization/creditauthorization-service";
import ConfirmationDialog from "@/admin/shared/ConfirmationDialog";
import { toast } from "sonner";
import { _adminOrderService } from "@/services/admin/Order/order";

// import LogInDialog from "./components/LogInDialog";

interface Package {
  id: number;
  name: string;
  monthValidity: number;
  noOfJobAdCredits: number;
  noOfScoutEmailCredits: number;
  noOfBannerAdCredits: number;
  noOfVideoAdCredits: number;
  description: string;
  price: number;
}

type Props = {};

const BuyPackage = (props: Props) => {
  const [isAccountVerified, setIsAccountVerified] = useState(false);
  const [isAccountVerifyDialogOpen, setIsAccountVerifyDialogOpen] =
    useState(false);

  const [jobAddQuantity, setJobAddQuantity] = useState(0);
  const [scoutEmailQty, setScoutEmailQty] = useState(0);
  const [bannerAdQty, setBannerAdQty] = useState(0);
  const [videoAdQty, setVideoAdQty] = useState(0);

  const packageList: Package[] = [
    {
      id: 0,
      name: "Free Trial",
      monthValidity: 1,
      noOfJobAdCredits: 10,
      noOfScoutEmailCredits: 300,
      noOfBannerAdCredits: 2,
      noOfVideoAdCredits: 0,
      description: "Valid for 1 month only",
      price: 94500,
    },
    {
      id: 1,
      name: "Packages",
      monthValidity: 1,
      noOfJobAdCredits: 10,
      noOfScoutEmailCredits: 300,
      noOfBannerAdCredits: 2,
      noOfVideoAdCredits: 0,
      description: "One time payment plans",
      price: 94500,
    },
    {
      id: 2,
      name: "Monthly Subscription",
      monthValidity: 1,
      noOfJobAdCredits: 30,
      noOfScoutEmailCredits: 900,
      noOfBannerAdCredits: 5,
      noOfVideoAdCredits: 0,
      description: "With Job Posting Features",
      price: 274500,
    },
    {
      id: 3,
      name: "Single Purchase",
      monthValidity: 1,
      noOfJobAdCredits: 50,
      noOfScoutEmailCredits: 1200,
      noOfBannerAdCredits: 10,
      noOfVideoAdCredits: 2,
      description: "Buy Customized Credits",
      price: 451800,
    },
  ];

  const [isBuyPackageDialogOpen, setIsBuyPackageDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [membershipDiscount, setMembershipDiscount] = useState(0);

  const [isConfirmationDialogOpen, setIsConfirmationDialogOpen] =
    useState<boolean>(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const navigate = useNavigate();
  const user = localStorage.getItem("user");
  const parsedUser = user ? JSON.parse(user) : null;

  const {
    data: freeTrial,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => getFreeTrialCustomizedPackage(parsedUser.id),
    queryKey: ["freeTrialCustomizedPackage"],
    enabled: !!parsedUser.id,
    refetchInterval: 5000,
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

  const handleActivateFreeTrial = async () => {
    const isConfirmed = await confirmSubmission();
    if (isConfirmed) {
      mutation.mutate();
    }
  };
  const confirmSubmission = () => {
    return new Promise<boolean>((resolve) => {
      setConfirmResolve(() => resolve);
      setIsConfirmationDialogOpen(true);
    });
  };
  const handleConfirm = (confirmed: boolean) => {
    //console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setIsConfirmationDialogOpen(false);
  };
  const mutation = useMutation({
    mutationFn: () => activateFreeTrial(freeTrial?.data?.freeTrialId),
    onMutate: () => {
      toast.loading("Activating free trial...", {
        id: "free-trial-activation",
      });
    },
    onSuccess: (success: any) => {
      console.log("success", success);
      toast.success(success?.message, {
        id: "free-trial-activation",
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message, {
        id: "free-trial-activation",
      });
    },
  });
  return (
    <div className="px-7 pt-4">
      <div className="">
        <h2 className="text-primary text-2xl font-semibold mb-2">
          Choose Your Plan
        </h2>
        {membershipDiscount == 0 && (
          <h4 className="text-base bg-sky-100 w-fit rounded px-2">
            Be a{" "}
            <span className="font-bold underline">
              <Link to={"/client/premium-membership"}>Premium Member</Link>
            </span>{" "}
            and enjoy exclusive perks & special discounts of up to 30% on every
            purchase.
          </h4>
        )}
      </div>

      <section className="my-20">
        {/* <h2 className="text-base text-gray-400 font-medium mb-5">
          Available Plans
        </h2> */}
        <div className="flex justify-center">
          <div
            className={`grid ${
              freeTrial?.data?.isVisible ? "md:grid-cols-4" : "md:grid-cols-3"
            } grid-cols-1 gap-8`}
          >
            {/* <Card className="h-[470px] border-none hover:shadow-lg hover:shadow-gray-500 shadow-sm shadow-gray-800 relative bg-gray-700 text-white  hover:scale-105 ease-in-out duration-200 transition-all">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">Free-Trial</CardTitle>
          
                <Badge className="font-semibold">Free</Badge>
              </div>
              <CardDescription className="text-neutral-50">
                Valid for 30 days
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-7">
              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <CalendarCheck2 size={24} />
                  <div className="flex items-end gap-1">
                    <p className="text-xl font-semibold">
                      1{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        month validity
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <BriefcaseBusiness size={24} />
                  <div className="flex items-end gap-1">
                    <p className="text-xl font-semibold">
                      2{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Job Ad Credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <Mail size={24} />
                  <div className="flex items-end gap-1">
                    <p className="text-xl font-semibold">
                      5{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Scout Email credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <BetweenVerticalStart size={24} />
                  <div className="flex items-end gap-1">
                    <p className="text-xl font-semibold">
                      0{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Banner Ad credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <Video size={24} />
                  <div className="flex items-end gap-1">
                    <p className="text-xl font-semibold">
                      0{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Video Ad credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end absolute bottom-0 w-full">
              <Button
                onClick={() => {
                  if (isAccountVerified) {
                    setSelectedPlan(0);
                    setIsBuyPackageDialogOpen(true);
                  } else {
                    setIsAccountVerifyDialogOpen(true);
                  }

                  //   setIsUpdateDialogOpen(true);
                  //   setSelectedPackage(packageType);
                }}
              >
                Avail Plan
              </Button>
            </CardFooter>
          </Card> */}
            <Card className="bg-white hover:shadow-lg hover:scale-[1.02] duration-75 flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="flex flex-col gap-y-2 items-center justify-center">
                    <PackageOpen className="w-10 h-10 text-yellow-800" />
                    <CardTitle className="text-3xl font-bold ">
                      Packages
                    </CardTitle>
                    <CardDescription className="font-semibold"></CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-7">
                  <CardDescription className="text-muted-foreground">
                    Price varies on package type availed
                  </CardDescription>
                  <div className="flex justify-start items-center gap-3">
                    <PackageCheck className="text-green-800 h-10 w-8" />
                    <div>
                      <p className="text-lg text-muted-foreground font-semibold">
                        Basic
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-start items-center gap-3">
                    <PackageCheck className="text-green-800 h-10 w-8" />
                    <div>
                      <p className="text-lg text-muted-foreground font-semibold">
                        Standard
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-start items-center gap-3">
                    <PackageCheck className="text-green-800 h-10 w-8" />
                    <div>
                      <p className="text-lg text-muted-foreground font-semibold">
                        Premium
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-start items-center gap-3">
                    <CalendarCheck2 className="text-green-800 h-10 w-8" />
                    <div>
                      <p className="text-base font-semibold ">
                        1 month, 3 months, 6 months, 12 months
                      </p>
                    </div>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="flex justify-end  w-full ">
                <Link to={"/client/buy-package"}>
                  <Button className="bg-yellow-800">View Packages</Button>
                </Link>
              </CardFooter>
            </Card>
            {/* <Card className=" border-none hover:shadow-lg hover:shadow-emerald-500 shadow-sm shadow-emerald-800 relative bg-emerald-800 text-neutral-50 hover:scale-105 ease-in-out duration-200 transition-all">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">Monthly Subscription</CardTitle>
                <CardDescription></CardDescription>
              </div>
              <CardDescription className="text-neutral-300">
                Hassle-free monthly-based subscription.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-7">

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <BriefcaseBusiness size={24} />
                  <div className="flex flex-col gap-1">
                    <div className="flex items-end">
                      <div
                        className="p-1 bg-primary text-primary-foreground rounded"
                        onClick={(e) => {
                          e.preventDefault();
                          if (jobAddQuantity > 0) {
                            setJobAddQuantity((qty) => qty - 1);
                          }
                        }}
                      >
                        <Minus size={10} />
                      </div>
                      
                      <p className="text-base font-semibold border-b border-primary mx-2 px-2">
                        {jobAddQuantity}
                      </p>
                      <div
                        className="p-1 bg-primary text-primary-foreground rounded"
                        onClick={(e) => {
                          e.preventDefault();
                          setJobAddQuantity((qty) => qty + 1);
                        }}
                      >
                        <Plus size={10} />
                      </div>
                    </div>
                    <div>
                      <p>
                        <span className="text-base font-normal italic text-neutral-300">
                          customized Job Ad Credits
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <Mail size={24} />
                  <div className="flex items-end gap-1">
                    <p className="font-semibold">
                      Customized{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Scout Email credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <BetweenVerticalStart size={24} />
                  <div className="flex items-end gap-1">
                    <p className="font-semibold">
                      Customized{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Banner Ad credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <div className="flex items-center gap-3">
                  <Video size={24} />
                  <div className="flex items-end gap-1">
                    <p className="font-semibold">
                      Customized{" "}
                      <span className="text-base font-normal italic text-neutral-300">
                        Video Ad credits
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end absolute bottom-0 w-full">
              <Button
                onClick={() => {
                  if (isAccountVerified) {
                    setIsBuyPackageDialogOpen(true);
                    setSelectedPlan(2);
                  } else {
                    setIsAccountVerifyDialogOpen(true);
                  }
                }}
              >
                Subscribe Now
              </Button>
            </CardFooter>
          </Card> */}
            <Card className="bg-white hover:shadow-lg hover:scale-[1.02] duration-75 flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="flex flex-col gap-y-2 items-center justify-center">
                    <ShoppingBag className="w-10 h-10 text-sky-600" />
                    <CardTitle className="text-3xl font-bold ">
                      Single Purchase
                    </CardTitle>
                    <CardDescription className="font-semibold"></CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-7 ">
                  <CardDescription className="text-muted-foreground">
                    Buy credits based on your needs
                  </CardDescription>

                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <BriefcaseBusiness size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Job Ad credits
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <Mail size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Scout Email credits
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <ScrollText size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Banner Ad credits
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <Video size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Video Ad credits
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </div>
              <CardFooter className="flex justify-end w-full">
                <Link to={"/client/single-purchase"}>
                  <Button className="bg-sky-800">Buy Credits</Button>
                </Link>
              </CardFooter>
            </Card>
            <Card className="bg-white hover:shadow-lg hover:scale-[1.02] duration-75 flex flex-col justify-between">
              <div>
                <CardHeader>
                  <div className="flex flex-col gap-y-2 items-center justify-center">
                    <ClockAlertIcon className="w-10 h-10 text-green-600" />
                    <CardTitle className="text-3xl font-bold ">
                      Limited time Offer!
                    </CardTitle>
                    <CardDescription className="font-semibold"></CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col gap-7 ">
                  <CardDescription className="text-muted-foreground">
                    Buy credits based on your needs
                  </CardDescription>

                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <BriefcaseBusiness size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Job Ad credits
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <Mail size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Scout Email credits
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <ScrollText size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Banner Ad credits
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-start gap-3">
                    <div className="flex items-center gap-3">
                      <Video size={24} />
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-base text-muted-foreground">
                          Video Ad credits
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </div>
              <CardFooter className="flex justify-end w-full">
                <Link to={"/client/campaign"}>
                  <Button
                    className="bg-green-800"

                    // if (isAccountVerified) {
                    //   setSelectedPlan(0);
                    //   navigate("/buy-package");
                    // } else {
                    //   setIsAccountVerifyDialogOpen(true);
                    // }

                    //   setIsUpdateDialogOpen(true);
                    //   setSelectedPackage(packageType);
                  >
                    View Offers
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {freeTrial?.data?.isVisible ? (
              <Card className="bg-white hover:shadow-lg hover:scale-[1.02] duration-75 flex flex-col justify-between">
                <div>
                  <CardHeader>
                    <div className="flex flex-col gap-y-2 items-center justify-center">
                      <div className="w-12 h-12 text-transparent bg-clip-text">
                        <Package size={48} className="text-orange-500" />
                      </div>

                      <CardTitle className="text-3xl font-bold">
                        Free Trial
                      </CardTitle>
                      <CardDescription className="font-semibold"></CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-7">
                    <CardDescription className="text-muted-foreground text-wrap">
                      Start your free trial and explore what we offer — no
                      payment needed.
                    </CardDescription>

                    {[
                      [
                        freeTrial?.data?.jobAdCredits,
                        "Job Ad credits",
                        BriefcaseBusiness,
                      ],
                      [
                        freeTrial?.data?.scoutEmailCredits,
                        "Scout Email credits",
                        Mail,
                      ],
                      [
                        freeTrial?.data?.bannerAdCredits,
                        "Banner Ad credits",
                        ScrollText,
                      ],
                      [
                        freeTrial?.data?.videoAdCredits,
                        "Video Ad credits",
                        Video,
                      ],
                      [null, "1 Month Validity", CalendarCheck2],
                    ]
                      .filter(([value]) => value !== null && value !== 0) // ✅ hide null or 0
                      .map(([value, label, Icon], idx) => (
                        <div className="flex justify-start gap-3" key={idx}>
                          <div className="flex items-center gap-3">
                            <Icon size={24} />
                            <div className="flex items-end gap-1">
                              <p className="font-bold text-base text-primary">
                                {value}
                              </p>
                              <p className="font-semibold text-base text-muted-foreground">
                                {label}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </CardContent>
                </div>
                <CardFooter className="flex justify-end w-full">
                  <Button
                    className="bg-orange-600"
                    disabled={freeTrial?.data?.isActivated}
                    onClick={() => handleActivateFreeTrial()}
                  >
                    Activate
                  </Button>
                </CardFooter>
              </Card>
            ) : null}
          </div>
        </div>
      </section>

      <section className="flex flex-col items-center gap-y-1 text-center">
        <p>Are you looking for a customized plan for your advertising needs?</p>
        <p>
          We can personalize an advertising solution designed to fit your budget
          perfectly.
        </p>
        <p>
          Contact us:{" "}
          <a
            href="mailto:advertising@bilingual-job.com"
            className="font-bold text-blue-600 hover:underline"
          >
            advertising@bilingual-job.com
          </a>
        </p>
      </section>

      <UnverifiedAccountAlert
        isOpen={isAccountVerifyDialogOpen}
        onOpenChange={setIsAccountVerifyDialogOpen}
        onVerify={() => {
          setIsAccountVerified((prev) => !prev);
          console.log("isAccountVerified:", isAccountVerified);
        }}
      />

      {selectedPlan === 0 ? (
        <BuyFreeTrialDialog
          isOpen={isBuyPackageDialogOpen}
          onOpenChange={setIsBuyPackageDialogOpen}
        />
      ) : null}

      {selectedPlan === 2 ? (
        <BuySubscriptionDialog
          isOpen={isBuyPackageDialogOpen}
          onOpenChange={setIsBuyPackageDialogOpen}
        />
      ) : null}

      {selectedPlan === 3 ? (
        <BuySinglePurchaseDialog
          isOpen={isBuyPackageDialogOpen}
          onOpenChange={setIsBuyPackageDialogOpen}
        />
      ) : null}
      {isConfirmationDialogOpen && (
        <ConfirmationDialog
          isOpen={isConfirmationDialogOpen}
          onOpenChange={setIsConfirmationDialogOpen}
          onConfirm={handleConfirm}
          description="Are you sure you want to activate the free trial?"
          variantType="default"
        />
      )}

      {/* <BuyPackageDialog isOpen={isBuyPackageDialogOpen} onOpenChange={setIsBuyPackageDialogOpen} packageInfo={packageList[0]}/> */}
    </div>
  );
};

export default BuyPackage;
