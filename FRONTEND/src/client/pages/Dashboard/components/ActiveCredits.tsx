import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { _creditService } from "@/services/client/Credit/CreditService";
import { useQuery } from "@tanstack/react-query";
import {
  BetweenVerticalStart,
  BriefcaseBusiness,
  Mail,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type Props = {};

const ActiveCredits = (props: Props) => {
  const navigate = useNavigate();
  const [credits, setCredits] = useState({
    jobAdCredits: 0,
    scoutEmailCredits: 0,
    bannerAdCredits: 0,
    videoAdCredits: 0,
  });

  const {
    data: activeCredits,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["activeCredits"],
    queryFn: _creditService.getActiveCredits,
  });

  useEffect(() => {
    if (activeCredits) {
      let jobAdCreditCount = 0;
      let scoutEmailCreditCount = 0;
      let bannerAdCreditCount = 0;
      let videoAdCreditCount = 0;

      activeCredits.forEach((ac) => {
        jobAdCreditCount += ac.jobAdCredits - ac.consumedJobAdCredits;
        scoutEmailCreditCount +=
          ac.scoutEmailCredits - ac.consumedScoutEmailCredits;
        bannerAdCreditCount += ac.bannerAdCredits - ac.consumedBannerAdCredits;
        videoAdCreditCount += ac.videoAdCredits - ac.consumedVideoAdCredits;
      });

      setCredits({
        jobAdCredits: jobAdCreditCount,
        scoutEmailCredits: scoutEmailCreditCount,
        bannerAdCredits: bannerAdCreditCount,
        videoAdCredits: videoAdCreditCount,
      });
    }
  }, [activeCredits]);

  return (
    <Card 
                      className="hover:border-primary rounded-xl border border-border/50  transition-all duration-200 cursor-pointer group backdrop-blur-sm"
>
      <CardHeader>
        <CardTitle className="text-lg text-green-600">Active Credits</CardTitle>
      </CardHeader>
      <CardContent className="">
        {/* <div className="space-y-3 ">
          <div className="grid grid-cols-2 gap-3 items-center py-2  ">
            <div className="flex items-center gap-2">
              <Package size={28} />
              <CardDescription className="text-sm font-semibold">
                Package Plan
              </CardDescription>
            </div>

            <div className="flex justify-end">
              <CardDescription className="text-base font-bold">
                Standard
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <CalendarArrowUpIcon size={20} />
              <CardDescription className="text-sm font-semibold">
                Valid Until
              </CardDescription>
            </div>

            <div className="flex justify-end gap-2">
              <CardDescription className="text-sm font-semibold">
                {formatDate("12/19/2024")}
              </CardDescription>
            </div>
          </div>
        </div>

        <Separator className="my-3" /> */}

        <div className="">
          <div className="grid grid-cols-2 gap-3 items-center py-2 border-b border-border">
            <div className="flex items-center gap-2">
              <BriefcaseBusiness size={28} />
              <CardDescription className="text-sm font-semibold">
                Job Ad Credits
              </CardDescription>
            </div>

            <div className="flex justify-end">
              <CardDescription className="text-base font-bold ">
                {credits.jobAdCredits}
              </CardDescription>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center py-2 border-b border-border">
            <div className="flex items-center gap-2">
              <Mail size={28} />
              <CardDescription className="text-sm font-semibold">
                Scout Email Credits
              </CardDescription>
            </div>

            <div className="flex justify-end">
              <CardDescription className="text-base font-bold ">
                {credits.scoutEmailCredits}
              </CardDescription>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center py-2 border-b border-border">
            <div className="flex items-center gap-2">
              <BetweenVerticalStart size={28} />
              <CardDescription className="text-sm font-semibold">
                Banner Ad Credits
              </CardDescription>
            </div>

            <div className="flex justify-end">
              <CardDescription className="text-base font-bold ">
                {credits.bannerAdCredits}
              </CardDescription>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center py-2 border-b border-border">
            <div className="flex items-center gap-2">
              <Video size={28} />
              <CardDescription className="text-sm font-semibold">
                Video Ad Credits
              </CardDescription>
            </div>

            <div className="flex justify-end">
              <CardDescription className="text-base font-bold ">
                {credits.videoAdCredits}
              </CardDescription>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button
          onClick={() => {
            navigate("/client/subscriptions/credits");
          }}
        >
          View More
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ActiveCredits;
