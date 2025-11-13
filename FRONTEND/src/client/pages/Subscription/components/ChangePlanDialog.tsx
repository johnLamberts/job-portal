import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { IMembershipResponse } from "@/models/clientModels/PremiumMembership/IPremiumMembership"
import { RootState } from "@/redux/store";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { _clientMembershipPlan } from "@/services/client/PremiumMembershipService";
import { useQuery } from "@tanstack/react-query";
import { Check, Medal } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import ChangePlanConfirmationDialog from "./ChangePlanConfirmationDialog";

type Props = {
    isMianOpen: boolean;
    MainOpenChange: (open: boolean) => void;
    onConfirmedChangePlan: (paypalPlanId: string) => void;
}

type PricingCardProps = {
    title: string
    monthlyPrice: number
    description: string
    features: string[]
    actionLabel: string
    popular?: boolean
    exclusive?: boolean,
    icon: React.ReactNode,
    paypalPlanId: string,
    tax: number,
    isSubscribed: boolean
}


const PricingHeader = ({ title, subtitle }: { title: string; subtitle: string }) => (
    <section className="text-center">
        <h2 className="text-3xl font-bold">{title}</h2>
        <p className="text-xl pt-1">{subtitle}</p>
        <br />
    </section>
)


const CheckItem = ({ text }: { text: string }) => (
    <div className="flex gap-2">
        <Check size={18} className="my-auto w-7 h-7 text-primary font-semibold" />
        <p className="pt-0.5 text-zinc-700 dark:text-zinc-300 text-sm">{text}</p>
    </div>
)

const enhancePlan = (plan: IMembershipResponse): PricingCardProps => {
    let icon = null;
    let popular = false;
    let exclusive = false;

    switch (plan.membershipPlanName.toLowerCase()) {
        case "bronze":
            icon = <span className="text-[#6d4c41] text-5xl">🥉</span>;
            break;
        case "silver":
            icon = <span className="text-[#c0c0c0] text-5xl" >🥈</span>;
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
        actionLabel: "Change Plan",
        icon,
        popular,
        exclusive,
        paypalPlanId: plan.paypalPlanId,
        tax: plan.tax,
        isSubscribed: plan.isSubscribed
    };
};

const ChangePlanDialog = ({ isMianOpen, MainOpenChange, onConfirmedChangePlan }: Props) => {
    const navigate = useNavigate();
    const currentUser = useSelector((state: RootState) => state.auth);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [postedMembershipPlan, setPostedMembershipPlan] = useState<IMembershipResponse[]>([]);
    const [isChangePlanSubscriptionAlertDialogOpen, setIsChangePlanSubscriptionAlertDialogOpen] = useState(false);
    const [isChangingPlan, setIsChangingPlan] = useState(false);
    const [selectedPaypalPlanId, setSelectedPaypalPlanId] = useState("")

    const { data, refetch: refetchMembershipPlan } = useQuery({
        queryFn: async () => {
            setIsLoading(true);
            const membershipPlans = await _clientMembershipPlan.getMembershipPlan();
            setIsLoading(false);
            return membershipPlans;
        },
        queryKey: ["postedMembershipPlan"], //
        refetchOnWindowFocus: false,
        enabled: true,
    });

    const {
        data: clientInfo,
        error,
    } = useQuery({
        queryKey: ["clientInfo"],
        queryFn: () => _clientProfileService.getMainProfile(),
        enabled: currentUser != undefined,
        refetchOnWindowFocus: false,
    });

    useEffect(() => {
        if (data) {
            setPostedMembershipPlan(data);
            console.log(clientInfo);
            console.log(data);
        }
    }, [data]);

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
                    "animate-background-shine bg-white dark:bg-[linear-gradient(110deg,#000103,45%,#1e2631,55%,#000103)] bg-[length:200%_100%] transition-colors": exclusive,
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
                        <h3 className="text-3xl font-bold">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(monthlyPrice)}</h3>
                        <span className="flex flex-col justify-end text-sm mb-1">
                            /month
                        </span>
                    </div>
                </CardContent>
            </div>
            <CardFooter className="mt-2">
                <Button
                    disabled={clientInfo?.membershipType == title}
                    onClick={() => {
                        setIsChangePlanSubscriptionAlertDialogOpen(true);
                        //Pass the paypal plan id
                        setSelectedPaypalPlanId(paypalPlanId);

                    }}
                    className="relative inline-flex w-full items-center justify-center rounded-2xl bg-green-700 text-white dark:bg-white px-6 font-medium dark:text-black transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 focus:ring-offset-slate-50"
                >
                    {clientInfo?.membershipType == title ? "Current Plan" : "Change Plan"}
                    {/* {actionLabel} */}
                </Button>
            </CardFooter>
        </Card>
    );

    return (
        <>
            {/* Main Plan Dialog */}
            {isMianOpen && (
                <Dialog open={isMianOpen && !isChangePlanSubscriptionAlertDialogOpen} onOpenChange={MainOpenChange}>
                    <DialogContent className="max-w-[60%] max-h-[90vh] overflow-y-auto">
                        <DialogDescription>
                            <PricingHeader
                                title="Change Your Plan"
                                subtitle="Switch to a different membership tier to get the benefits that suit you best."
                            />
                            <section className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-8 mt-5">
                                {isLoading ? (
                                    <div className="flex justify-center items-center w-full h-full">Loading...</div>
                                ) : (
                                    postedMembershipPlan.map((plan) => {
                                        const enhancedPlan = enhancePlan(plan);
                                        return (
                                            <div key={plan.membershipPlanId} className="flex flex-col items-center">
                                                <PricingCard {...enhancedPlan} />
                                            </div>
                                        );
                                    })
                                )}
                            </section>
                        </DialogDescription>
                    </DialogContent>
                </Dialog>
            )}

            <ChangePlanConfirmationDialog
                isOpen={isChangePlanSubscriptionAlertDialogOpen}
                onOpenChange={setIsChangePlanSubscriptionAlertDialogOpen}
                onRemove={() => {
                    setIsChangePlanSubscriptionAlertDialogOpen(false);
                    setTimeout(() => {
                        MainOpenChange(false);
                        if (selectedPaypalPlanId) {
                            onConfirmedChangePlan(selectedPaypalPlanId);
                        }
                    }, 300); 
                }}
            />

        </>
    );
}

export default ChangePlanDialog;


