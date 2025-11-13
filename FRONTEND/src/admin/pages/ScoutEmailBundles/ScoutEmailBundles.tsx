import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mail } from "lucide-react";
import React, { useState } from "react";

import LogInDialog from "./components/LogInDialog";

interface ScoutEmailBundle {
  id: number;
  name: string;
  noOfCredits: number;
  price: number;
}

const scoutEmailBundles: ScoutEmailBundle[] = [
  {
    id: 1,
    name: "Starter Pack",
    noOfCredits: 300,
    price: 699.99,
  },
  {
    id: 2,
    name: "Basic Bundle",
    noOfCredits: 500,
    price: 979.99,
  },
  {
    id: 3,
    name: "Pro Package",
    noOfCredits: 1000,
    price: 1499.99,
  },
  {
    id: 4,
    name: "Business Pack",
    noOfCredits: 2000,
    price: 2499.99,
  },
  {
    id: 5,
    name: "Enterprise Bundle",
    noOfCredits: 5000,
    price: 7899.99,
  },
];

const ScoutEmailBundles = () => {
  const [isLogInDialogOpen, setIsLoginDialogOpen] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedBundle, setSelectedBundle] = useState<ScoutEmailBundle | null>(
    null
  );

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
        <div className="h-full flex flex-col justify-center items-center text-muted-foreground">
          You are not authorized to access this module.
        </div>
      </>
    );
  } else {
    return (
      <div>
        <div className="flex justify-between items-center mb-7">
          <h2 className="text-xl font-semibold ">Scout Email Bundle Master</h2>
          <Button>Add New Bundle</Button>
        </div>

        <section className="mb-6">
          {/* <h2 className="text-base text-muted-foreground font-medium mb-3">
            Valid for 1 Month
          </h2> */}
          <div className="flex flex-wrap items-center gap-3 gap-y-5">
            {scoutEmailBundles.map((bundle) => {
              return (
                <Card className="w-[350px] hover:shadow-md hover:border-primary hover:shadow-primary ">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">{bundle.name}</CardTitle>
                      <CardDescription className="font-semibold">
                        {new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: "USD",
                        }).format(bundle.price)}
                      </CardDescription>
                    </div>
                    <CardDescription>
                      Click edit to update bundle information.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-start gap-3">
                      <Mail size={24} />
                      <div>
                        <p className="text-base font-semibold">
                          {bundle.noOfCredits}{" "}
                          <span className="text-muted-foreground font-semibold">
                            Scout Email credits
                          </span>
                        </p>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end">
                    <Button
                      onClick={() => {
                        setIsUpdateDialogOpen(true);
                        setSelectedBundle(bundle);
                      }}
                    >
                      Update
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    );
  }
};

export default ScoutEmailBundles;
