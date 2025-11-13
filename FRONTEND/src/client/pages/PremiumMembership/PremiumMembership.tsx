import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import React, { useContext, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Medal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { IMembershipResponse } from "@/models/clientModels/PremiumMembership/IPremiumMembership";
import { _clientMembershipPlan } from "@/services/client/PremiumMembershipService";
import { useQuery } from "@tanstack/react-query";
import { MembershipContext } from "@/client/hooks/membershipContext";
import { Skeleton } from "@/components/ui/skeleton";

type PricingCardProps = {
  title: string;
  monthlyPrice: number;
  description: string;
  features: string[];
  actionLabel: string;
  popular?: boolean;
  exclusive?: boolean;
  icon: React.ReactNode;
  paypalPlanId: string;
  tax: number;
  isSubscribed: boolean;
};

const PricingHeader = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) => (
  <section className="text-center">
    <h2 className="text-3xl font-bold">{title}</h2>
    <p className="text-xl pt-1">{subtitle}</p>
    <br />
  </section>
);

const CheckItem = ({ text }: { text: string }) => (
  <div className="flex gap-2">
    <Check size={18} className="my-auto w-7 h-7 text-primary font-semibold" />
    <p className="pt-0.5 text-zinc-700 dark:text-zinc-300 text-sm">{text}</p>
  </div>
);

const enhancePlan = (plan: IMembershipResponse): PricingCardProps => {
  let icon = null;
  let popular = false;
  let exclusive = false;

  switch (plan.membershipPlanName.toLowerCase()) {
    case "bronze":
      icon = <span className="text-[#6d4c41] text-5xl">🥉</span>;
      break;
    case "silver":
      icon = <span className="text-[#c0c0c0] text-5xl">🥈</span>;
      popular = false;
      break;
    case "gold":
      icon = <span className="text-[#ffd700] text-5xl">🥇</span>;
      exclusive = false;
      break;
    default:
      icon = <Medal className="text-gray-300" size={60} />;
  }
  const key = [
    `${plan.membershipPlanName} Member Badge`,
    `${plan.discount}% discounts on all packages`,
    "Featured logo on the homepage",
  ];
  return {
    title: plan.membershipPlanName,
    monthlyPrice: plan.price,
    description: `Enjoy ${plan.discount}% discount on all packages and get a featured logo on the homepage.`,
    features: plan.keyFeatures && plan.keyFeatures.length > 0 ? key : [],
    actionLabel: "Subscribe",
    icon,
    popular,
    exclusive,
    paypalPlanId: plan.paypalPlanId,
    tax: plan.tax,
    isSubscribed: plan.isSubscribed,
  };
};

const PremiumMembership = () => {
  //Added by Jason
  const { membership } = useContext(MembershipContext);

  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [postedMembershipPlan, setPostedMembershipPlan] = useState<
    IMembershipResponse[]
  >([]);

  const { data, refetch: refetchMembershipPlan } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const membershipPlans = await _clientMembershipPlan.getMembershipPlan();
      setIsLoading(false);
      return membershipPlans;
    },
    queryKey: ["postedMembershipPlan"],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  useEffect(() => {
    if (data) {
      setPostedMembershipPlan(data);
    }
  }, [data]);

  const IsDisabled = (title: string) => {
    if (membership == title) {
      return true;
    }
    return false;
  };

  const PricingCard = ({
    title,
    monthlyPrice,
    description,
    features,
    actionLabel,
    popular,
    exclusive,
    icon,
    paypalPlanId,
    tax,
    isSubscribed,
  }: PricingCardProps) => (
    <Card
      className={cn(
        "w-72 flex flex-col justify-between py-1 mx-auto sm:mx-0 hover:scale-105 duration-100",
        popular ? "border-rose-400" : "border-zinc-700",
        {
          "animate-background-shine bg-white dark:bg-[linear-gradient(110deg,#000103,45%,#1e2631,55%,#000103)] bg-[length:200%_100%] transition-colors":
            exclusive,
        }
      )}
    >
      <div>
        <CardHeader className="pb-8 pt-4">
          <div className="flex justify-center">{icon}</div>
          <CardTitle className="text-zinc-700 dark:text-zinc-300 text-5xl text-center font-semibold">
            {title}
          </CardTitle>
          <CardDescription className="pt-1.5 h-12">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 mt-2">
          {features.map((feature: string) => (
            <CheckItem key={feature} text={feature} />
          ))}
          <div className="mt-2 flex justify-center gap-0.5">
            <h3 className="text-3xl font-bold">
              {new Intl.NumberFormat("en-PH", {
                style: "currency",
                currency: "PHP",
              }).format(monthlyPrice)}
            </h3>
            <span className="flex flex-col justify-end text-sm mb-1">
              /Year
            </span>
          </div>
        </CardContent>
      </div>
      <CardFooter className="mt-2">
        <Button
          disabled={IsDisabled(title)}
          onClick={() => {
            navigate("/client/premium-membership/checkout", {
              state: {
                selectedPlan: {
                  title,
                  monthlyPrice,
                  description,
                  features,
                  actionLabel,
                  paypalPlanId,
                  tax,
                  // optionally add more raw fields here like plan ID
                },
              },
            });
          }}
          className="relative inline-flex w-full items-center justify-center rounded-2xl bg-green-700 text-white dark:bg-white px-6 font-medium dark:text-black transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50"
        >
          {actionLabel}
        </Button>
      </CardFooter>
    </Card>
  );

  return (
    <div className="py-8">
      <PricingHeader
        title="Be a Premium Member"
        subtitle="Upgrade your account to enjoy exclusive discounts and benefits"
      />
      <section className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-8 mt-8">
        {isLoading && (
          <div className="flex justify-center gap-x-6">
            {[1, 2, 3].map((index) => {
              return (
                <div key={index} className="flex justify-center gap-x-6">
                  <Skeleton className="h-[450px] w-64 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                </div>
              );
            })}
          </div>
        )}
        {!isLoading &&
          postedMembershipPlan.map((plan) => {
            const enhancedPlan = enhancePlan(plan);
            return (
              <div
                key={plan.membershipPlanId}
                className="flex flex-col items-center"
              >
                <PricingCard {...enhancedPlan} />
              </div>
            );
          })}
      </section>
    </div>
  );
};

export default PremiumMembership;
