import AddMembershipPlanDialog from "./Components/AddMembershipPlan";
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { _adminMembershipPlan } from "@/services/admin/MembershipPlan/MembershipPlanService";
import {
  IMembershipFeatureResponse,
  IMembershipResponse,
} from "@/models/adminModels/IMembership";
import { useQuery } from "@tanstack/react-query";
import UpdateMembershipPlanDialog from "./Components/UpdateMembershipPlan";

type props = {};
const pricingTiers = [
  {
    name: "BRONZE",
    badge: "Bronze Member Badge",
    discount: "10%",
    price: 500,
    color: "text-[#6d4c41]",
    icon: "🥉",
  },
  {
    name: "SILVER",
    badge: "Silver Member Badge",
    discount: "30%",
    price: 1000,
    color: "text-[#c0c0c0]",
    icon: "🥈",
  },
  {
    name: "GOLD",
    badge: "Gold Member Badge",
    discount: "50%",
    price: 1500,
    color: "text-[#ffd700]",
    icon: "🥇",
  },
];
const IconBadge = ({ plantype }: { plantype: string }) => {
  switch (plantype.toLocaleUpperCase()) {
    case "BRONZE":
      return <span className="text-[#6d4c41]">🥉</span>;
    case "SILVER":
      return <span className="text-[#c0c0c0]">🥈</span>;
    case "GOLD":
      return <span className="text-[#ffd700]">🥇</span>;
    default:
      return null;
  }
};
const BoldDiscountText = ({
  text,
  discount,
}: {
  text: string;
  discount?: number;
}) => {
  // If discount is provided, replace any existing percentage in the text
  const processedText =
    discount !== undefined ? text.replace(/\d+%/, `${discount}%`) : text;

  const boldedText = processedText.replace(
    /(\d+%|discounts|discount|Featured logo)/gi,
    "<strong>$1</strong>"
  );

  return <span dangerouslySetInnerHTML={{ __html: boldedText }} />;
};
const MembershipPlan = (props: props) => {
  const [isOpenAddMembershipPlanDialog, setIsOpenAddMembershipPlanDialog] =
    useState(false);
  const [
    isOpenUpdateMembershipPlanDialog,
    setIsOpenUpdateMembershipPlanDialog,
  ] = useState(false);
  const [membershipPlanId, setMembershipPlanId] = useState<number>(0);
  const [membershipPlanName, setMembershipPlanName] = useState<string>("");
  const [price, setPrice] = useState<number>(0);
  const [discount, setDiscount] = useState<number>(0);
  const [tax, settax] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [postedMembershipPlan, setPostedMembershipPlan] = useState<
    IMembershipResponse[]
  >([]);
  const [keyFeatures, setKeyFeatures] = useState<
    IMembershipFeatureResponse[] | null
  >(null);

  const { data, refetch: refetchMembershipPlan } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const membershipPlans = await _adminMembershipPlan.getMembershipPlan();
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
  const isDevelopmentOrTest =
    import.meta.env.MODE === "development" || import.meta.env.MODE === "test";
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex justify-between items-center mt-4">
          <div className="flex items-center gap-x-2">
            <h2 className="text-xl font-semibold">Membership Classification</h2>
          </div>
        </div>
        <div className=" items-center gap-2">
          {isDevelopmentOrTest && (
            <Button
              className=""
              variant="default"
              onClick={() => setIsOpenAddMembershipPlanDialog(true)}
            >
              Add Plan
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 justify-center p-6">
        {isLoading && (
          <div className="flex justify-center items-center w-full h-full">
            Loading...
          </div>
        )}
        {!isLoading &&
          postedMembershipPlan.length > 0 &&
          postedMembershipPlan.map((plan) => (
            <Card
              key={plan.membershipPlanId}
              className="w-80 max-w-sm border rounded-xl shadow-md p-4 bg-amber-50 dark:bg-[hsl(20_8%_12%)]"
            >
              <CardContent className="p-4 h-full flex flex-col items-center text-center">
                <div className="flex items-center gap-2 mb-8">
                  <span className="text-4xl">
                    <IconBadge plantype={plan.membershipPlanName} />
                  </span>
                  <h2 className={`text-4xl font-bold`}>
                    {plan.membershipPlanName}
                  </h2>
                </div>
                <div className="space-y-3 text-lg text-left w-full">
                  {plan.keyFeatures?.map((feature, index) => (
                    <p key={index} className="flex items-start gap-2">
                      <Check className=" text-green-500" />
                      <span>
                        {BoldDiscountText({
                          text: feature.featureDesc,
                          discount: plan.discount,
                        })}
                      </span>
                    </p>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="relative item-center justify-center mr-5 mb-5 ml-5">
                <div className="mt-7">
                  <div className="text-2xl font-bold -mt-[90px]">
                    ₱{plan.price.toLocaleString()}
                  </div>
                </div>
                <Button
                  className="w-full absolute -mt-[45px]"
                  onClick={(e) => {
                    setIsOpenUpdateMembershipPlanDialog(true);
                    setMembershipPlanId(plan.membershipPlanId);
                    setMembershipPlanName(plan.membershipPlanName);
                    setPrice(plan.price);
                    setDiscount(plan.discount);
                    settax(plan.tax);
                    setKeyFeatures(plan.keyFeatures);
                  }}
                >
                  Edit
                </Button>
              </CardFooter>
            </Card>
          ))}
      </div>

      <AddMembershipPlanDialog
        isOpen={isOpenAddMembershipPlanDialog}
        onOpenChange={(setOpen) => {
          setIsOpenAddMembershipPlanDialog(setOpen);
          if (!setOpen) refetchMembershipPlan();
        }}
      />

      <UpdateMembershipPlanDialog
        isOpen={isOpenUpdateMembershipPlanDialog}
        onOpenChange={(setOpen) => {
          setIsOpenUpdateMembershipPlanDialog(setOpen);
          if (!setOpen) refetchMembershipPlan();
        }}
        membershipPlanId={membershipPlanId}
        membershipPlanName={membershipPlanName}
        Price={price}
        Discount={discount}
        Tax={tax}
        keyFeatures={keyFeatures}
      />
    </div>
  );
};

export default MembershipPlan;
