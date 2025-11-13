import { getActiveCampaigns } from "@/services/admin/SpecialCampaign/Special-Campaign-service";
import { useQuery } from "@tanstack/react-query";
import CampaignCard from "./components/CampaignCard";
import ActivationCalendar from "../BuyPackage/components/ActivationCalendar";
import { useState } from "react";
import { IPackage } from "@/models/adminModels/ISpecialCampaign";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {};

const Campaigns = (props: Props) => {
  const navigate = useNavigate();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [campaignItems, setCampaignItems] = useState<IPackage[]>([]);
  const [selectedCampaignItem, setSelectedCampaignItem] =
    useState<IPackage | null>(null);
  const {
    data: activeCampaigns,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["packages"],
    queryFn: getActiveCampaigns,
    refetchOnWindowFocus: false,
  });

  const handleSelectCampaign = (selectedItem: IPackage) => {
    setIsDatePickerOpen(true);
    setSelectedCampaignItem(selectedItem);
    console.log(selectedCampaignItem);
  };

  const handleSelectActivationDate = async (selectedDate: Date) => {
    setIsDatePickerOpen(false);

    // Correct for the local timezone offset
    selectedDate.setMinutes(
      selectedDate.getMinutes() - selectedDate.getTimezoneOffset()
    );

    console.log("Date selected: ", selectedDate);
    navigate("/client/campaign/checkout", {
      state: {
        selectedPackage: {
          selectedCampaignItem,
          selectedDate: selectedDate,
        },
      },
      // optionally add more raw fields here like plan ID
    });
  };

  return (
    <>
      <div className="px-7 py-4 ">
        <section className="space-y-6">
          <h2 className="text-center text-3xl font-bold ">
            Limited Time Offer!
          </h2>
        </section>

        <section className="mt-12">
          {isLoading ? (
            <div className="flex gap-x-6">
              {[1, 2, 3, 4].map((index) => {
                return (
                  <Skeleton key={index} className="h-96 w-96 bg-gray-300 dark:bg-gray-700 animate-pulse" />
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-10">
              {activeCampaigns != undefined && activeCampaigns.length > 0 ? (
                activeCampaigns.map((campaignItem) => (
                  <CampaignCard
                    campaignItem={campaignItem}
                    monthValidity={Number(campaignItem.packageValidityInMonths)}
                    onSelectCampaign={handleSelectCampaign}
                  />
                ))
              ) : (
                <div> No packages available.</div>
              )}
            </div>
          )}
        </section>
        <ActivationCalendar
          isOpen={isDatePickerOpen}
          onOpenChange={setIsDatePickerOpen}
          onSelectDate={handleSelectActivationDate}
        />
      </div>
    </>
  );
};

export default Campaigns;
