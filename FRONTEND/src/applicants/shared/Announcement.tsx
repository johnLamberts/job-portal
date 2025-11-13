import { Megaphone, X } from "lucide-react";
import { useState } from "react";
import AnnouncementDialogModal from "./Dialogs/AnnouncementDialogModal";
import { useQuery } from "@tanstack/react-query";
import { getLatestAnnoucement } from "@/services/admin/announcement/announcement-service";
import { useTranslation } from "@/provider/translation-provider";

type Props = {
  onClose: () => void;
};

const Announcement = ({ onClose }: Props) => {
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [isDisplayed, setIsDisplayed] = useState(true);

  const { data: latestAnnouncement, isSuccess: latestAnnoucementIsSuccess } =
    useQuery({
      queryFn: getLatestAnnoucement,
      queryKey: ["latest-annoucement"],
      staleTime: Infinity,
    });

  return (
    // <div className=" absolute top-[5px] left-[37%] z-20 w-[37%] container mx-auto rounded-xl bg-gradient-to-r from-red-600 to-red-400 text-neutral-100">
    <>
      {latestAnnouncement && isDisplayed && (
        <div className="mb-4 w-[98%] md:w-[50%] xl:w-[37%] z-20    container mx-auto rounded-xl bg-announcement-gradient">
          {/* flex justify-between items-center  */}
          {/* <div className="grid grid-cols-announcement-grid items-center"> */}
          <div className="relative w-full md:py-3 md:px-5 py-2">
            <div className="w-[90%] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Megaphone className="w-10 text-white" />
                <div className=" flex items-center text-base font-semibold italic gap-2">
                  <div className="text-sm font-semibold italic text-neutral-50  md:text-sm xl:text-lg">
                    {latestAnnouncement.title}
                  </div>
                  {/* <div
                  // className="font-semibold text-sm px-3 py-1  rounded-lg cursor-pointer text-primary-foreground bg-primary "
                  className="font-semibold underline cursor-pointer text-primary "
                  onClick={() => {
                    setIsAnnouncementModalOpen(true);
                  }}
                >
                  Check
                </div> */}
                </div>
              </div>
              <div // className="font-semibold text-sm px-3 py-1  rounded-lg cursor-pointer text-primary-foreground bg-primary "
                // className="ml-2 font-semibold underline cursor-pointer text-neutral-100 "
                className="ml-2 font-semibold text-sm px-3 py-1  rounded-lg cursor-pointer bg-yellow-400 "
                onClick={() => {
                  setIsAnnouncementModalOpen(true);
                }}
              >
                View
              </div>
            </div>
            <X
              className="absolute top-[5px] right-[10px] cursor-pointer w-4"
              onClick={() => {
                setIsDisplayed(false);
                onClose();
              }}
            />
          </div>

          {/* Boost your hiring success this holiday
          season with our Holiday Sale! */}

          <AnnouncementDialogModal
            isOpen={isAnnouncementModalOpen}
            onOpenChange={setIsAnnouncementModalOpen}
            announcement={latestAnnouncement}
          />
        </div>
      )}
    </>
  );
};
export default Announcement;
