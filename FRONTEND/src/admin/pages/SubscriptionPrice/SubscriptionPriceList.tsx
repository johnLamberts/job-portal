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
  BetweenVerticalStart,
  BriefcaseBusiness,
  CalendarCheck2,
  Mail,
  Video,
} from "lucide-react";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import LogInDialog from "./components/LogInDialog";
import UpdateSubscriptionDialog from "./components/UpdateSubscriptionDialog";

interface Subscription {
  id: number;
  name: string;
  noOfJobAdCredits: number;
  noOfScoutEmailCredits: number;
  noOfBannerAdCredits: number;
  noOfVideoAdCredits: number;
  price: number;
}

const subscriptionDetails: Subscription = {
  id: 1,
  name: "Monthly Subscription",
  noOfJobAdCredits: 10,
  noOfScoutEmailCredits: 300,
  noOfBannerAdCredits: 3,
  noOfVideoAdCredits: 2,
  price: 15000,
};

interface SubscriptionPriceListProps {}

const SubscriptionPriceList = ({}: SubscriptionPriceListProps) => {
  const [isLogInDialogOpen, setIsLoginDialogOpen] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);

  if (isLogInDialogOpen) {
    return (
      <>
        <LogInDialog
          isOpen={isLogInDialogOpen}
          onOpenChange={setIsLoginDialogOpen}
          onAuthorize={setIsAuthorized}
        />
      </>
    );
  }

  if (!isAuthorized) {
    return (
      <>
        <div className="h-full flex flex-col justify-center items-center text-muted-foreground italic">
          You are not authorized to access this module.
        </div>
      </>
    );
  } else {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-6">
          Subscription Price Master
        </h2>

        <Card className="w-[400px] hover:shadow-md hover:border-primary hover:shadow-primary ">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">
                {subscriptionDetails.name}
              </CardTitle>
              <CardDescription>
                {/* {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(subscriptionDetails.price)} */}
              </CardDescription>
            </div>
            <CardDescription>
              Click edit to update price and credits.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-start items-center gap-3">
              <BriefcaseBusiness size={24} />
              <div>
                <div className="flex gap-2">
                  <p className="text-base font-semibold">min: 1 </p>
                  <p className="text-base font-semibold">
                    max: {subscriptionDetails.noOfJobAdCredits}{" "}
                  </p>
                </div>

                <p className="text-muted-foreground">Job Ad credits</p>
              </div>
            </div>

            <div className="flex justify-start items-center gap-3">
              <Mail size={24} />
              <div>
                <div className="flex gap-2">
                  <p className="text-base font-semibold">min: 1 </p>
                  <p className="text-base font-semibold">
                    max: {subscriptionDetails.noOfScoutEmailCredits}{" "}
                  </p>
                </div>

                <p className="text-muted-foreground">Scout Email credits</p>
              </div>
            </div>

            <div className="flex justify-start items-center gap-3">
              <BetweenVerticalStart size={24} />
              <div>
                <div className="flex gap-2">
                  <p className="text-base font-semibold">min: 1 </p>
                  <p className="text-base font-semibold">
                    max: {subscriptionDetails.noOfBannerAdCredits}{" "}
                  </p>
                </div>

                <p className="text-muted-foreground">Banner Ad credits</p>
              </div>
            </div>

            <div className="flex justify-start items-center gap-3">
              <Video size={24} />
              <div>
                <div className="flex gap-2">
                  <p className="text-base font-semibold">min: 1 </p>
                  <p className="text-base font-semibold">
                    max: {subscriptionDetails.noOfVideoAdCredits}{" "}
                  </p>
                </div>

                <p className="text-muted-foreground">Video Ad credits</p>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              onClick={() => {
                setIsUpdateDialogOpen(true);
              }}
            >
              Update
            </Button>
          </CardFooter>
        </Card>

        <UpdateSubscriptionDialog
          isOpen={isUpdateDialogOpen}
          onOpenChange={setIsUpdateDialogOpen}
          subscriptionInfo={subscriptionDetails}
        />
      </div>
    );
  }
};

export default SubscriptionPriceList;
