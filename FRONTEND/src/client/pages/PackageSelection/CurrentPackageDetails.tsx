import { AppSidebar } from "../../shared/app-sidebar";
import Header from "../../shared/Header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import {
  CalendarCheck2,
  BriefcaseBusiness,
  Mail,
  BetweenVerticalStart,
  Video,
} from "lucide-react";

type Props = {};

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

const packageType: Package = {
  id: 1,
  name: "Basic",
  monthValidity: 1,
  noOfJobAdCredits: 10,
  noOfScoutEmailCredits: 300,
  noOfBannerAdCredits: 2,
  noOfVideoAdCredits: 0,
  price: 94500,
};

const CurrentPackageDetails = (props: Props) => {
  return (
    <>
      {" "}
      <h2 className="text-xl font-semibold mb-6 px-7 mt-4">
        Current Availed Package
      </h2>
      <div className="px-7 grid grid-cols-2 mt-4">
        <div>
          <Card className="w-[350px] hover:border-primary">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">{packageType.name}</CardTitle>
                <CardDescription>
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(packageType.price)}
                </CardDescription>
              </div>
              <CardDescription>
                This is the latest package you availed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-start gap-3">
                <CalendarCheck2 size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.monthValidity}{" "}
                    <span className="italic font-normal">month validty</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <BriefcaseBusiness size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.noOfJobAdCredits}{" "}
                    <span className="italic font-normal">Job Ad credits</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <Mail size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.noOfScoutEmailCredits}{" "}
                    <span className="italic font-normal">
                      Scout Email credits
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <BetweenVerticalStart size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.noOfBannerAdCredits}{" "}
                    <span className="italic font-normal">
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
                    <span className="italic font-normal">Video Ad credits</span>
                  </p>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex justify-center gap-3 border-t border-border pt-4">
              <Button variant="outline" onClick={() => {}}>
                Renew Package
              </Button>

              <Button onClick={() => {}}>Shop Package</Button>
            </CardFooter>
          </Card>
        </div>

        <div>
          <Card className="w-[350px] hover:border-primary">
            <CardHeader>
              <CardTitle>Your Current Credits</CardTitle>
              <CardDescription>Track your credits here.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-start gap-3">
                <CalendarCheck2 size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.monthValidity}{" "}
                    <span className=" italic font-normal">month validty</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <BriefcaseBusiness size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.noOfJobAdCredits}{" "}
                    <span className=" italic font-normal">Job Ad credits</span>
                  </p>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <Mail size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.noOfScoutEmailCredits}{" "}
                    <span className=" italic font-normal">
                      Scout Email credits
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex justify-start gap-3">
                <BetweenVerticalStart size={24} />
                <div>
                  <p className="text-base font-normal">
                    {packageType.noOfBannerAdCredits}{" "}
                    <span className=" italic font-normal">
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
                    <span className=" italic font-normal">
                      Video Ad credits
                    </span>
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button onClick={() => {}}>Buy More Credits</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
};

export default CurrentPackageDetails;
