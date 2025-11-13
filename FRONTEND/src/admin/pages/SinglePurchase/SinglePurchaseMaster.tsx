import { useState } from "react";
import LogInDialog from "./components/LogInDialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BriefcaseBusiness,
  Mail,
  BetweenVerticalStart,
  Video,
} from "lucide-react";
import UpdateSinglePurchaseDetails from "./components/UpdateSinglePurchaseDetailsDialog";

interface SinglePurchaseDetails {
  id: number;
  name: string;
  pricePerJobAdCredits: number;
  pricePerScoutEmailCredits: number;
  pricePerBannerAdCredits: number;
  pricePerVideoAdCredits: number;
}

const singlePurchaseDetails: SinglePurchaseDetails = {
  id: 1,
  name: "Single Purchase",
  pricePerJobAdCredits: 1500,
  pricePerScoutEmailCredits: 300,
  pricePerBannerAdCredits: 5000,
  pricePerVideoAdCredits: 7000,
};

type Props = {};

const SinglePurchaseMaster = (props: Props) => {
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
        <h2 className="text-xl font-semibold mb-6">Single Purchase Master</h2>

        <Card className="w-[400px] hover:shadow-md hover:border-primary hover:shadow-primary ">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">
                {singlePurchaseDetails.name}
              </CardTitle>
            </div>
            <CardDescription>
              Click edit to update price per credit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-start gap-3">
              <BriefcaseBusiness size={24} />
              <div>
                <p className="text-base font-semibold">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(singlePurchaseDetails.pricePerJobAdCredits)}
                  <span className="text-muted-foreground">
                    {" "}
                    - per Job Ad credit
                  </span>
                </p>
              </div>
            </div>

            <div className="flex justify-start gap-3">
              <Mail size={24} />
              <div>
                <p className="text-base font-semibold">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(singlePurchaseDetails.pricePerScoutEmailCredits)}
                  <span className="text-muted-foreground">
                    {" "}
                    - per Scout Email credit
                  </span>
                </p>
              </div>
            </div>

            <div className="flex justify-start gap-3">
              <BetweenVerticalStart size={24} />
              <div>
                <p className="text-base font-semibold">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(singlePurchaseDetails.pricePerBannerAdCredits)}
                  <span className="text-muted-foreground">
                    {" "}
                    - per Banner Ad credit
                  </span>
                </p>
              </div>
            </div>

            <div className="flex justify-start gap-3">
              <Video size={24} />
              <div>
                <p className="text-base font-semibold">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(singlePurchaseDetails.pricePerVideoAdCredits)}
                  <span className="text-muted-foreground">
                    {" "}
                    - per Video Ad credit
                  </span>
                </p>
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

        <UpdateSinglePurchaseDetails
          isOpen={isUpdateDialogOpen}
          onOpenChange={setIsUpdateDialogOpen}
          singlePurchaseInfo={singlePurchaseDetails}
        />
      </div>
    );
  }
};

export default SinglePurchaseMaster;
