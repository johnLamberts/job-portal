import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IPackage } from "@/models/adminModels/IPackagePriceMaster";
import Features from "./Features";
import { useCurrency } from "@/hooks/use-currency";

type Props = {
  monthValidity: number;
  packageInfo: IPackage;
  onSelectPackage: (selectedPackage: IPackage) => void;
};

const PackagePlanCard = ({
  monthValidity,
  packageInfo,
  onSelectPackage,
}: Props) => {
  const { formatToCurrency } = useCurrency();
  return (
    // <Card
    //   className={`w-72 flex flex-col justify-between py-1 ₱{popular ? "border-rose-400" : "border-zinc-700"} mx-auto sm:mx-0
    //     animate-background-shine bg-white dark:bg-[linear-gradient(110deg,#000103,45%,#1e2631,55%,#000103)] bg-[length:200%_100%] transition-colors":
    //       exclusive hover:scale-[1.03] duration-100`}
    // >
    <Card className="w-72 flex flex-col justify-between py-1 mx-auto sm:mx-0 hover:border-4 hover:border-yellow-600  hover:scale-[1.03] duration-100">
      <CardHeader className="pb-8 pt-4">
        <div className="flex justify-center">
          <PackageCheck
            className={`${
              packageInfo.packageType == "Premium"
                ? "text-yellow-600"
                : packageInfo.packageType == "Standard"
                ? "text-green-700"
                : ""
            } w-16 h-16`}
          />
        </div>
        <CardTitle className="text-zinc-700 dark:text-zinc-300 text-4xl text-center font-semibold">
          {packageInfo.packageType}
          <div className="text-nowrap text-lg">
            {monthValidity} month{monthValidity > 1 ? "s" : ""} validity
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 grid grid-flow-row auto-rows-max gap-2">
        {/* Feature items */}
        {packageInfo.jobAdCredits > 0 && (
          <Features
            description={`${packageInfo.jobAdCredits} Job Ad Credits`}
          />
        )}
        {packageInfo.scoutEmailCredits > 0 && (
          <Features
            description={`${packageInfo.scoutEmailCredits} Scout Email Credits`}
          />
        )}
        {packageInfo.bannerAdCredits > 0 && (
          <Features
            description={`${packageInfo.bannerAdCredits} Banner Ad Credits`}
          />
        )}
        {packageInfo.videoAdCredits > 0 && (
          <Features
            description={`${packageInfo.videoAdCredits} Video Ad Credits`}
          />
        )}
        {packageInfo?.sellingPoints
          ?.filter((s) => s !== "")
          .map((point, index) => (
            <Features key={index} description={point} />
          ))}
      </CardContent>

      <CardFooter className="flex flex-col items-center justify-between flex-1">
        <div className="flex flex-col items-center gap-4 w-full mt-auto">
          <div className="pt-4">
            <h3 className="text-3xl font-bold text-center">
              {formatToCurrency(packageInfo.packagePrice, "PHP") ?? "-"}
            </h3>
          </div>

          <Button
            onClick={() => onSelectPackage(packageInfo)}
            className={`w-full rounded-2xl px-6 font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400 focus:ring-offset-slate-50 ${
              packageInfo.packageType === "Premium"
                ? "bg-yellow-600"
                : packageInfo.packageType === "Standard"
                ? "bg-green-700"
                : "bg-slate-700"
            }`}
          >
            Select
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default PackagePlanCard;
