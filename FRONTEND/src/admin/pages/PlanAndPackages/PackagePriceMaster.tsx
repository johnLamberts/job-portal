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
  IPackage,
  IPackagePriceMasterDto,
} from "@/models/adminModels/IPackagePriceMaster";
import { getPackagePrice } from "@/services/admin/packagepricemaster/package-price-master-service";
import { useQuery } from "@tanstack/react-query";
import {
  BetweenHorizontalEnd,
  Briefcase,
  CalendarCheck,
  Mail,
  Video,
} from "lucide-react";
import UpdatePackagePriceDialog from "./components/UpdatePackagePriceDialog";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import LoginDialog from "@/admin/shared/LoginDialog";

const PackagePriceMaster = () => {
  const [open, setIsOpen] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(true);
  const { data, isLoading, error, isError, refetch } = useQuery({
    queryKey: ["PackagePriceMasterData"],
    queryFn: () => getPackagePrice(),
    staleTime: 5000,
  });
  console.log(data);
  return (
    <div>
      <div className="flex justify-between items-start p-1">
        <h2 className="text-xl font-bold">Package Price Master</h2>
      </div>
      <div className="space-y-8 pl-3">
        {isLoading ? (
          <div className="grid grid-cols-3 gap-6">
            {[...Array(12)].map((_, idx) => (
              <Card key={idx} className="rounded-lg">
                <CardHeader className="flex flex-row justify-between">
                  <Skeleton className="h-6 bg-slate-400  w-1/2 mb-2" />

                  <Skeleton className="h-4  bg-slate-400 w-1/3" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 bg-slate-400  w-3/4" />
                  <Skeleton className="h-4 bg-slate-400  w-2/3" />
                  <Skeleton className="h-4 bg-slate-400  w-2/4" />
                  <Skeleton className="h-4 bg-slate-400  w-2/3" />
                  <Skeleton className="h-4 bg-slate-400  w-2/5" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-8 bg-slate-400  w-20" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          data &&
          data.map((packageGroup: IPackagePriceMasterDto) => (
            <div key={packageGroup.packageValidityInMonths}>
              {/* Section Title */}
              <h3 className="scroll-m-20 text-xl font-bold tracking-tight my-2">
                Valid for {packageGroup.packageValidityInMonths} Month(s)
              </h3>

              {/* Packages displayed in a row */}
              <div className="grid grid-cols-3 gap-4">
                {packageGroup.packages?.length > 0 ? (
                  packageGroup.packages.map((pkg: IPackage) => (
                    <Card
                      key={pkg.packagePriceId}
                      className="rounded-lg hover:z-10 transform transition-transform duration-300 hover:scale-103 hover:border-yellow-500 hover:border-[2px]"
                    >
                      <CardHeader className="p-5">
                        <CardTitle>
                          <h3 className="text-[20px] font-bold tracking-tight">
                            {pkg.packageType}
                          </h3>
                          <span className="text-lg font-semibold">
                            Price: ₱{""}
                            {pkg.packagePrice.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        </CardTitle>
                        <CardDescription className="italic text-[12px]">
                          <p className="-mt-2">
                            Click edit to update package information.
                          </p>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 list-none text-sm text-gray-700">
                          <li className="flex items-center gap-2">
                            <CalendarCheck size={20} />
                            <span className="text-[12px] font-semibold">
                              Month Validity:{" "}
                              {packageGroup.packageValidityInMonths}
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Briefcase size={20} className="text-purple-500" />
                            <span className="text-[12px] font-semibold">
                              Job Ads: {pkg.jobAdCredits}
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Mail size={20} className="text-green-500" />
                            <span className="text-[12px] font-semibold">
                              Scout Emails: {pkg.scoutEmailCredits}
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Video size={20} className="text-red-500" />
                            <span className="text-[12px] font-semibold">
                              Video Ads: {pkg.videoAdCredits}
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <BetweenHorizontalEnd
                              size={20}
                              className="text-yellow-500"
                            />
                            <span className="text-[12px] font-semibold">
                              Banner Ads: {pkg.bannerAdCredits}
                            </span>
                          </li>
                        </ul>
                      </CardContent>
                      <CardFooter className="float-right">
                        <Button
                          size="sm"
                          onClick={() => {
                            setIsOpen(true);
                            setSelectedId(pkg.packagePriceId);
                          }}
                        >
                          Update
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                ) : (
                  <p className="col-span-3 text-gray-500">
                    No packages available.
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <UpdatePackagePriceDialog
        open={open}
        isOpen={setIsOpen}
        packagePriceId={selectedId}
      />

      <LoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
        title="Login to Package Price Master"
      />
    </div>
  );
};
export default PackagePriceMaster;
