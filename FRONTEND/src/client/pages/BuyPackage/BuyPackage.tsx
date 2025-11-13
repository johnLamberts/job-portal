import { Package } from "lucide-react";
import { useEffect, useState } from "react";
// import UpdatePackageDialog from "./components/UpdatePackageDialog";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getActivePackages } from "@/services/admin/packagepricemaster/package-price-master-service";
import { IPackage } from "@/models/adminModels/IPackagePriceMaster";
import PackagePlanCard from "./components/PackagePlanCard";
import { useNavigate } from "react-router-dom";
import ActivationCalendar from "./components/ActivationCalendar";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { notificationApiBaseUrl } from "@/services/axiosInstance";
import * as signalR from "@microsoft/signalr";
import { IRTUpdatedPackageMasterResponse } from "@/models/masterModels/RealTimeResponse/UpdatedMasterModel";
import { _dashboardService } from "@/services/client/DashboardService";
import { Spinner } from "@/components/ui/spinner";
import { Skeleton } from "@/components/ui/skeleton";
// import LogInDialog from "./components/LogInDialog";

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

const BuyPackage = (props: Props) => {
  const navigate = useNavigate();
  const [isBuyPackageDialogOpen, setIsBuyPackageDialogOpen] = useState(false);
  const [packagesOptions, setPackagesOptions] = useState<IPackage[]>([]);

  const [isDatePickerOpen, setIsDatePickerOpen] = useState<boolean>(false);

  const [selectedPackageToOrder, setSelectedPackageToOrder] =
    useState<IPackage | null>(null);
  const [viewedPackage, setViewedPackage] = useState<Package | null>(null);

  const validityOptions = [1, 3, 6, 12];

  // state to track the selected month validity of packages
  const [selectedValidity, setSelectedValidity] = useState<number>(1);

  const authenticated = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const { data: verificationStatus } = useQuery({
    queryKey: ["verficationStatus"],
    queryFn: _dashboardService.getVerificationStatus,
    enabled: authenticated != null,
  });

  const {
    data: packagePriceMaster,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["packages"],
    queryFn: getActivePackages,
    // refetchOnWindowFocus: false,

    //staleTime: 5000,
  });

  // Store Packages in state
  useEffect(() => {
    if (packagePriceMaster) {
      setPackagesOptions(packagePriceMaster);
    }
  }, [packagePriceMaster]);

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  //   Subscribe to any UPDATE events in Package Master items
  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token

    const url = `${notificationApiBaseUrl}/chathub`;
    console.log("Url: ", url);
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${notificationApiBaseUrl}/chathub`, {
        accessTokenFactory: () => accessToken || "",
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log("Connected to signal R!"))
      .catch((err: any) => console.error("SingalR Connection Error: ", err));

    connection.on(
      "ReceiveUpdatedPackageItem",
      (res: IRTUpdatedPackageMasterResponse) => {
        console.log("After Receiving    from signal R: ", res);
        // Do the state update here
        setPackagesOptions((prevItems) => {
          let updated = prevItems;

          if (res.eventResponseType === "CREATE") {
            // Add the item in the state array
            updated = [...updated, res];
          }

          if (res.eventResponseType === "UPDATE") {
            // Check if there is an item to be removed
            if (res.itemIdToRemove) {
              updated = updated.filter(
                (pi) => pi.packagePriceId !== res.packagePriceId
              );
            }

            //   Check if there is an item to be updated
            const exists = updated.some(
              (pi) => pi.packagePriceId === res.packagePriceId
            );

            if (exists) {
              // Update item in the state array
              updated = updated.map((pi) =>
                pi.packagePriceId === res.packagePriceId ? res : pi
              );
            } else {
              //Append item in the state array
              updated = [...updated, res];
            }
          }

          if (res.eventResponseType === "DELETE") {
            // Check if there is an item to be removed
            if (res.itemIdToRemove) {
              updated = updated.filter(
                (pi) => pi.packagePriceId !== res.itemIdToRemove
              );
            }
          }

          return updated;
        });
      }
    );

    return () => {
      console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken]);

  const getCardStyle = (packageType: string) => {
    if (packageType.toLowerCase() === "basic") {
      return "bg-stone-100 text-primary-foreground hover:shadow-md hover:shadow-stone-300 border-stone-500";
    } else if (packageType.toLowerCase() === "standard") {
      return "bg-cyan-200 text-primary-foreground hover:shadow-md hover:shadow-cyan-300 border-cyan-500";
    } else {
      return "bg-amber-200 text-primary-foreground hover:shadow-md hover:shadow-amber-300 border-amber-500";
    }
  };

  const isThereAvailablePackages = (monthValidity: number) => {
    if (packagePriceMaster != undefined) {
      let availablePackages = packagesOptions.filter(
        (pkg) => Number(pkg.noOfMonthValidity) == monthValidity
      ).length;

      return availablePackages > 0;
    }
  };

  const handleSelectActivationDate = async (selectedDate: Date) => {
    setIsDatePickerOpen(false);

    // Correct for the local timezone offset
    selectedDate.setMinutes(
      selectedDate.getMinutes() - selectedDate.getTimezoneOffset()
    );

    console.log("Date selected: ", selectedDate);
    navigate("/client/buy-package/checkout", {
      state: {
        selectedPackage: {
          selectedPackageToOrder,
          selectedDate: selectedDate,
        },
      },
      // optionally add more raw fields here like plan ID
    });
  };

  const handleSelectPackage = (selectedPackage: IPackage) => {
    if (verificationStatus?.isAccountVerified) {
      setSelectedPackageToOrder(selectedPackage);
      setIsDatePickerOpen(true);
    } else {
      navigate("/client/not-verified");
    }
  };

  return (
    <div className="px-7 py-4 ">
      <section className="space-y-6">
        <h2 className="text-center text-3xl font-semibold ">
          Select Your Package Duration
        </h2>
        <div className="flex justify-center items-center gap-x-6">
          {validityOptions.map((validtyOpt) => (
            <>
              {packagesOptions && isThereAvailablePackages(validtyOpt) ? (
                <Badge
                  className="text-base cursor-pointer"
                  onClick={() => setSelectedValidity(Number(validtyOpt))}
                  variant={
                    validtyOpt == selectedValidity ? "default" : "outline"
                  }
                >
                  {validtyOpt} {validtyOpt > 1 ? "months" : "month"}
                </Badge>
              ) : null}
            </>
          ))}
        </div>
      </section>

      <section className="space-y-6 mt-6">
        <h2 className="text-center text-4xl font-extrabold text-green-900">
          SELECT YOUR PLAN
        </h2>
      </section>
      {isLoading ? (
        <section className="mt-4">
          <div className="flex justify-center gap-x-6">
            {validityOptions.slice(0, 3).map((index) => {
              return (
                <div key={index} className="flex justify-center gap-x-6">
                  <Skeleton className="h-[450px] w-60 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="mt-4">
          <div className="flex justify-center gap-x-6">
            {packagesOptions &&
              packagesOptions
                .filter(
                  (pkg) => Number(pkg.noOfMonthValidity) == selectedValidity
                )
                .map((pkgItem) => (
                  <PackagePlanCard
                    monthValidity={Number(pkgItem.noOfMonthValidity)}
                    packageInfo={pkgItem}
                    onSelectPackage={handleSelectPackage}
                  />
                ))}
          </div>
        </section>
      )}

      <ActivationCalendar
        isOpen={isDatePickerOpen}
        onOpenChange={setIsDatePickerOpen}
        onSelectDate={handleSelectActivationDate}
      />
      {/* <BuyPackageDialog
        isOpen={isBuyPackageDialogOpen}
        onOpenChange={setIsBuyPackageDialogOpen}
        packageInfo={viewedPackage}
      /> */}
    </div>
  );
};

export default BuyPackage;
