import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardContent,
  CardHeader,
  CardFooter,
} from "@/components/ui/card";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { IPackage } from "@/models/adminModels/ISpecialCampaign";

import Features from "../../BuyPackage/components/Features";
import { BriefcaseBusiness, Mail, ScrollText, Video } from "lucide-react";
import moment from "moment";
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {
  campaignItem: IPackage;
  monthValidity: number;
  onSelectCampaign: (campaignItemId: IPackage) => void;
};

const CampaignCard = ({
  campaignItem,
  monthValidity,
  onSelectCampaign,
}: Props) => {
  console.log(campaignItem);

  return (
    // <Card className="w-[280px] min-h-[450px] hover:scale-[1.03] duration-75">
    // <Card className="h-[530px]  flex flex-col justify-between  duration-75 hover:border-4 hover:border-yellow-500">
    <Card className="flex flex-col justify-between  duration-75 hover:border-2 hover:border-yellow-500">
      <div>
        <CardHeader>
          <div className="flex flex-col justify-start items-start gap-y-2">
            <CardDescription className="text-xl font-bold">
              {campaignItem.promoTitle}
            </CardDescription>
            {campaignItem.discount != 0 && (
              <Badge className="bg-orange-600 hover:bg-orange-700 text-white text-xs">
                Save {campaignItem.discount}%
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-y-3">
            <div>
              <div className="flex justify-start">
                <CardDescription className="text-2xl font-bold">
                  {formatToCurrency(campaignItem.newPrice, "PHP")}
                </CardDescription>
              </div>
              {campaignItem.discount != 0 && (
                <>
                  <div className="flex justify-end">
                    <CardDescription className="text-sm line-through">
                      {formatToCurrency(campaignItem.originalPrice, "PHP")}
                    </CardDescription>
                  </div>

                  <CardDescription>
                    Valid for {monthValidity}{" "}
                    {monthValidity > 1 ? "months" : "month"}
                  </CardDescription>
                </>
              )}
            </div>

            <ScrollArea
              // className=" md:h-[190px] h-[180px] pr-2"
              viewportRef={null}
            >
              <div className="flex flex-col gap-y-2">
                {campaignItem.jobAdCredits != 0 && (
                  <div className="flex items-center gap-x-2">
                    <div className="flex items-center gap-x-2">
                      <BriefcaseBusiness className="w-5 h-5 text-purple-700 font-semibold shrink-0" />{" "}
                      <CardDescription className="text-sm font-semibold text-wrap">
                        {`${campaignItem.jobAdCredits} Job Ad Credits`}
                      </CardDescription>
                    </div>
                  </div>
                )}

                {campaignItem.scoutEmailCredits != 0 && (
                  <div className="flex items-center gap-x-2">
                    {/* <Features
                  description={`${campaignItem.scoutEmailCredits} Scout Email Credits`}
                /> */}

                    <div className="flex items-center gap-x-2">
                      <Mail className="w-5 h-5 text-green-700 font-semibold shrink-0" />{" "}
                      <CardDescription className="text-sm font-semibold text-wrap">
                        {`${campaignItem.scoutEmailCredits} Scout Email Credits`}
                      </CardDescription>
                    </div>
                  </div>
                )}

                {campaignItem.bannerAdCredits != 0 && (
                  <div className="flex items-center gap-x-2">
                    <div className="flex items-center gap-x-2">
                      <ScrollText className="w-5 h-5 text-yellow-700 font-semibold shrink-0" />{" "}
                      <CardDescription className="text-sm font-semibold text-wrap">
                        {`${campaignItem.bannerAdCredits} Banner Ad Credits`}
                      </CardDescription>
                    </div>
                    {/* <Features
                  description={`${campaignItem.bannerAdCredits} Banner Ad Credits`}
                /> */}
                  </div>
                )}

                {campaignItem.videoAdCredits != 0 && (
                  <div className="flex items-center gap-x-2">
                    <div className="flex items-center gap-x-2">
                      <Video className="w-5 h-5 text-red-700 font-semibold shrink-0" />{" "}
                      <CardDescription className="text-sm font-semibold text-wrap">
                        {`${campaignItem.videoAdCredits} Video Ad Credits`}
                      </CardDescription>
                    </div>
                    {/* <Features
                  description={`${campaignItem.videoAdCredits} Video Ad Credits`}
                /> */}
                  </div>
                )}
              </div>
              <div className="mt-2">
                {/* Selling points section */}
                {campaignItem.sellingPoints &&
                  campaignItem.sellingPoints.map((sellingPoint) => (
                    <div className="flex items-center gap-x-2 ">
                      <Features description={`${sellingPoint}`} />
                    </div>
                  ))}
              </div>
            </ScrollArea>
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex flex-col items-center">
        <div className="mb-3">
          <CardDescription className="text-base">
            Promo is Valid Until
          </CardDescription>
          <CardDescription className="text-base font-semibold">
            {moment(campaignItem.promoEndDate).format("LL")}
          </CardDescription>
        </div>
        <Button
          type="button"
          onClick={() => onSelectCampaign(campaignItem)}
          className="bg-slate-700  w-full"
        >
          Get Now
        </Button>
      </CardFooter>
    </Card>
  );
};

export default CampaignCard;
