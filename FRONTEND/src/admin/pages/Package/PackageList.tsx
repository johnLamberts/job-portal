import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-dropdown-menu";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@radix-ui/react-select";
import {
  BetweenVerticalStart,
  BriefcaseBusiness,
  CalendarCheck2,
  Mail,
  Video,
} from "lucide-react";
import { useState } from "react";
import UpdatePackageDialog from "./components/UpdatePackageDialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import LogInDialog from "./components/LogInDialog";

interface Package {
  id: number;
  name: string;
  monthValidity: number;
  noOfJobAdCredits: number;
  noOfScoutEmailCredits: number;
  noOfBannerAdCredits: number;
  noOfVideoAdCredits: number;
  price: number;
}

type Props = {};

const PackageList = (props: Props) => {
  const packageList: Package[] = [
    {
      id: 1,
      name: "Basic",
      monthValidity: 1,
      noOfJobAdCredits: 10,
      noOfScoutEmailCredits: 300,
      noOfBannerAdCredits: 2,
      noOfVideoAdCredits: 0,
      price: 94500,
    },
    {
      id: 2,
      name: "Standard",
      monthValidity: 1,
      noOfJobAdCredits: 30,
      noOfScoutEmailCredits: 900,
      noOfBannerAdCredits: 5,
      noOfVideoAdCredits: 0,
      price: 274500,
    },
    {
      id: 3,
      name: "Premium",
      monthValidity: 1,
      noOfJobAdCredits: 50,
      noOfScoutEmailCredits: 1200,
      noOfBannerAdCredits: 10,
      noOfVideoAdCredits: 2,
      price: 451800,
    },
    {
      id: 4,
      name: "Basic",
      monthValidity: 3,
      noOfJobAdCredits: 10,
      noOfScoutEmailCredits: 300,
      noOfBannerAdCredits: 2,
      noOfVideoAdCredits: 0,
      price: 94500,
    },
    {
      id: 5,
      name: "Standard",
      monthValidity: 3,
      noOfJobAdCredits: 30,
      noOfScoutEmailCredits: 900,
      noOfBannerAdCredits: 5,
      noOfVideoAdCredits: 0,
      price: 274500,
    },
    {
      id: 6,
      name: "Premium",
      monthValidity: 3,
      noOfJobAdCredits: 50,
      noOfScoutEmailCredits: 1200,
      noOfBannerAdCredits: 10,
      noOfVideoAdCredits: 2,
      price: 451800,
    },
    {
      id: 7,
      name: "Basic",
      monthValidity: 6,
      noOfJobAdCredits: 10,
      noOfScoutEmailCredits: 300,
      noOfBannerAdCredits: 2,
      noOfVideoAdCredits: 0,
      price: 94500,
    },
    {
      id: 8,
      name: "Standard",
      monthValidity: 6,
      noOfJobAdCredits: 30,
      noOfScoutEmailCredits: 900,
      noOfBannerAdCredits: 5,
      noOfVideoAdCredits: 0,
      price: 274500,
    },
    {
      id: 9,
      name: "Premium",
      monthValidity: 6,
      noOfJobAdCredits: 50,
      noOfScoutEmailCredits: 1200,
      noOfBannerAdCredits: 10,
      noOfVideoAdCredits: 2,
      price: 451800,
    },
    {
      id: 10,
      name: "Basic",
      monthValidity: 12,
      noOfJobAdCredits: 10,
      noOfScoutEmailCredits: 300,
      noOfBannerAdCredits: 2,
      noOfVideoAdCredits: 0,
      price: 94500,
    },
    {
      id: 11,
      name: "Standard",
      monthValidity: 12,
      noOfJobAdCredits: 30,
      noOfScoutEmailCredits: 900,
      noOfBannerAdCredits: 5,
      noOfVideoAdCredits: 0,
      price: 274500,
    },
    {
      id: 12,
      name: "Premium",
      monthValidity: 12,
      noOfJobAdCredits: 50,
      noOfScoutEmailCredits: 1200,
      noOfBannerAdCredits: 10,
      noOfVideoAdCredits: 2,
      price: 451800,
    },
  ];

  const [isLogInDialogOpen, setIsLoginDialogOpen] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);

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
        <h2 className="text-xl font-semibold mb-6">Package Price Master</h2>

        <section className="mb-6">
          <h2 className="text-base text-muted-foreground font-medium mb-3">
            Valid for 1 Month
          </h2>
          <div className="flex items-center gap-3">
            {packageList.map((packageType) => {
              if (packageType.monthValidity == 1) {
                return (
                  <Card className="w-[350px] hover:shadow-md hover:border-primary hover:shadow-primary ">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">
                          {packageType.name}
                        </CardTitle>
                        <CardDescription className="font-semibold">
                          {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(packageType.price)}
                        </CardDescription>
                      </div>
                      <CardDescription>
                        Click edit to update package information.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-start gap-3">
                        <CalendarCheck2 size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.monthValidity}{" "}
                            <span className="text-muted-foreground font-semibold">
                              month validty
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BriefcaseBusiness size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfJobAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Job Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Mail size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfScoutEmailCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Scout Email credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BetweenVerticalStart size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfBannerAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Banner Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Video size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfVideoAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Video Ad credits
                            </span>
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                      <Button
                        onClick={() => {
                          setIsUpdateDialogOpen(true);
                          setSelectedPackage(packageType);
                        }}
                      >
                        Update
                      </Button>
                    </CardFooter>
                  </Card>
                );
              }
            })}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-base text-muted-foreground font-medium mb-3">
            Valid for 3 Months
          </h2>
          <div className="flex items-center gap-3">
            {packageList.map((packageType) => {
              if (packageType.monthValidity == 3) {
                return (
                  <Card className="w-[350px] hover:shadow-md hover:border-primary hover:shadow-primary ">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">
                          {packageType.name}
                        </CardTitle>
                        <CardDescription className="font-semibold">
                          {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(packageType.price)}
                        </CardDescription>
                      </div>
                      <CardDescription>
                        Click edit to update package information.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-start gap-3">
                        <CalendarCheck2 size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.monthValidity}{" "}
                            <span className="text-muted-foreground font-semibold">
                              month validty
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BriefcaseBusiness size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfJobAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Job Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Mail size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfScoutEmailCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Scout Email credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BetweenVerticalStart size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfBannerAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Banner Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Video size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfVideoAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Video Ad credits
                            </span>
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                      <Button
                        onClick={() => {
                          setIsUpdateDialogOpen(true);
                          setSelectedPackage(packageType);
                        }}
                      >
                        Update
                      </Button>
                    </CardFooter>
                  </Card>
                );
              }
            })}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-base text-muted-foreground font-medium mb-3">
            Valid for 6 Months
          </h2>
          <div className="flex items-center gap-3">
            {packageList.map((packageType) => {
              if (packageType.monthValidity == 6) {
                return (
                  <Card className="w-[350px] hover:shadow-md hover:border-primary hover:shadow-primary ">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">
                          {packageType.name}
                        </CardTitle>
                        <CardDescription className="font-semibold">
                          {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(packageType.price)}
                        </CardDescription>
                      </div>
                      <CardDescription>
                        Click edit to update package information.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-start gap-3">
                        <CalendarCheck2 size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.monthValidity}{" "}
                            <span className="text-muted-foreground font-semibold">
                              month validty
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BriefcaseBusiness size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfJobAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Job Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Mail size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfScoutEmailCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Scout Email credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BetweenVerticalStart size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfBannerAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Banner Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Video size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfVideoAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Video Ad credits
                            </span>
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                      <Button
                        onClick={() => {
                          setIsUpdateDialogOpen(true);
                          setSelectedPackage(packageType);
                        }}
                      >
                        Update
                      </Button>
                    </CardFooter>
                  </Card>
                );
              }
            })}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-base text-muted-foreground font-medium mb-3">
            Valid for 12 Month
          </h2>
          <div className="flex items-center gap-3">
            {packageList.map((packageType) => {
              if (packageType.monthValidity == 12) {
                return (
                  <Card className="w-[350px] hover:shadow-md hover:border-primary hover:shadow-primary ">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">
                          {packageType.name}
                        </CardTitle>
                        <CardDescription className="font-semibold">
                          {new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                          }).format(packageType.price)}
                        </CardDescription>
                      </div>
                      <CardDescription>
                        Click edit to update package information.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-start gap-3">
                        <CalendarCheck2 size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.monthValidity}{" "}
                            <span className="text-muted-foreground font-semibold">
                              month validty
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BriefcaseBusiness size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfJobAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Job Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Mail size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfScoutEmailCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Scout Email credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <BetweenVerticalStart size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfBannerAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Banner Ad credits
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-start gap-3">
                        <Video size={24} />
                        <div>
                          <p className="text-base font-semibold">
                            {packageType.noOfVideoAdCredits}{" "}
                            <span className="text-muted-foreground font-semibold">
                              Video Ad credits
                            </span>
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                      <Button
                        onClick={() => {
                          setIsUpdateDialogOpen(true);
                          setSelectedPackage(packageType);
                        }}
                      >
                        Update
                      </Button>
                    </CardFooter>
                  </Card>
                );
              }
            })}
          </div>
        </section>

        <UpdatePackageDialog
          isOpen={isUpdateDialogOpen}
          onOpenChange={setIsUpdateDialogOpen}
          packageInfo={selectedPackage}
        />
      </div>
    );
  }
};

export default PackageList;
