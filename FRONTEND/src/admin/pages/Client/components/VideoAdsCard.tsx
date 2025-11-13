import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useReactQuerySubscription } from "@/hooks/use-react-query-subscription";
import { ICreateVideoAd } from "@/models/clientModels/VideoManagement/ICreateVideoAd";
import { format } from "date-fns";
import { Trash2, Undo } from "lucide-react";
import { useEffect, useState } from "react";

type VideoAdsCardProps = {
  videoAds: ICreateVideoAd | null;
  handleDeleteClient: (id: number, str: string) => void;
  handleSuspend: (id: number, str: string) => void;
  handleUnsuspend: (id: number, str: string) => void;
  setdialogType: (type: string) => void;
  dialogType: string;
  isLoading: boolean;
  onPageChange: (page: number) => void;
};
export const VideoAdsCard = ({
  videoAds,
  isLoading,
  handleSuspend,
  handleUnsuspend,
  handleDeleteClient,
  setdialogType,
  onPageChange,
}: VideoAdsCardProps) => {
  const [selectedJob, setSelectedJob] = useState<ICreateVideoAd | null>(null);
  const [userVidAd, setuserVidAd] = useState<ICreateVideoAd[]>(
    Array.isArray(videoAds?.vidsAdsList.items) ? videoAds.vidsAdsList.items : []
  );

  const [loadingStates, setLoadingStates] = useState<{
    [key: string]: boolean;
  }>({});

  useEffect(() => {
    if (videoAds?.vidsAdsList.items) {
      setuserVidAd(videoAds?.vidsAdsList.items);
    }
  }, [videoAds]);

  console.log(videoAds, "Vide ads data");
  // setuserVidAd(Array.isArray(videoAds) ? videoAds : []);
  useReactQuerySubscription<ICreateVideoAd[]>({
    methodName: "ReceiveUpdatedVideo",
    stateUpdate: (res) => {
      setuserVidAd((prevItems) => {
        let updated = [...prevItems];
        // if (res.eventResponseType === "CREATE") {
        //   updated = [res, ...updated];
        // }
        if (res.eventResponseType === "UPDATE") {
          console.log("RES:", res);
          console.log("PrevItems:", updated);
          //const isExists = updated.find((item) => item.id === res.bannerId);
          const exists = updated.some((item) => item.id === res.videoId);
          if (exists) {
            updated = updated.map((item) =>
              item.id === res.videoId
                ? { ...item, isSuspended: res.isSuspended }
                : item
            );
          } else {
            updated = [res, ...updated];
          }
        }
        if (res.eventResponseType === "DELETE") {
          updated = updated.filter((item) => item.id !== res.videoId);
        }
        return updated;
      });
    },
  });

  const handleLoaded = (id: string) => {
    setLoadingStates((prev) => ({ ...prev, [id]: false }));
  };

  return (
    <div>
      {isLoading ? (
        <div>Loading...</div>
      ) : userVidAd && Object.keys(userVidAd).length > 0 ? (
        <div>
          <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-5">
            {userVidAd?.map((video: ICreateVideoAd) => (
              <Card key={video.id} className="border-black-500 shadow-md mb-7">
                <CardDescription className="flex flex-col justify-center text-center"></CardDescription>
                <CardContent className="mt-4">
                  <div className="justify-center h-[300px]">
                    <video
                      className="h-full w-full object-cover rounded"
                      controls
                      preload="metadata"
                      onLoadedData={() => handleLoaded(video.id as any)}
                      src={video?.videoPath as any}
                    />
                  </div>

                  <div className="space-y-2 mt-4">
                    <div>
                      <p className="uppercase tracking-wide text-sm font-bold text-gray-700">
                        Video Title
                      </p>
                      <p
                        className="text-2xl text-gray-900 truncate max-w-[250px]"
                        title={video.videoName}
                      >
                        {video.videoName}
                      </p>
                    </div>
                    <div>
                      <p className="uppercase tracking-wide text-sm font-bold text-gray-700">
                        Views
                      </p>
                      <p className="text-2xl text-gray-900">
                        {video.viewCount ?? 0}
                      </p>
                    </div>
                  </div>
                  <div className="flex py-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold">Status: </span>
                      {video.isSuspended ? (
                        <span className="text-black font-semibold bg-yellow-400 rounded-md ml-1 px-2 py-1">
                          Suspended
                        </span>
                      ) : video.isExpired ? (
                        <span className="text-black font-semibold bg-red-400 rounded-md ml-1 px-2 py-1">
                          Expired
                        </span>
                      ) : (
                        <span className="text-black font-semibold bg-green-400 rounded-md ml-1 px-2 py-1">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold">
                        Duration: {video.duration.toString()}{" "}
                        {video.duration == 1 ? "Month" : "Months"}
                      </span>
                    </div>

                    {/* <div className="flex-1 inline-flex items-center">
                                        <span className="text-gray-900 font-bold">
                                          Expiration date:{" "}
                                          {format(
                                            vidsObj.endDate,
                                            "MM/dd/yyyy"
                                          )}
                                        </span>
                                      </div> */}
                  </div>
                  <div className="flex py-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold text-nowrap">
                        Start date: {format(video.startDate, "MM/dd/yyyy")}
                      </span>
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold text-nowrap">
                        Expiration date: {format(video.endDate, "MM/dd/yyyy")}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex justify-end">
                  <div className="flex items-center justify-between w-full">
                    {video.isSuspended ? (
                      <Button
                        className="bg-green-500 hover:bg-green-400 text-black px-5 py-2 rounded-full flex items-center gap-2"
                        onClick={() => {
                          setdialogType(`unsuspend-vidads`);
                          handleUnsuspend(video.id, "Video");
                        }}
                      >
                        <Undo size={18} />
                        Unsuspend
                      </Button>
                    ) : video.isExpired ? (
                      <Button
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-5 py-2 rounded-full"
                        disabled={true}
                      >
                        Suspend
                      </Button>
                    ) : (
                      <Button
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-5 py-2 rounded-full"
                        onClick={() => {
                          setdialogType(`suspend-vidads`);
                          handleSuspend(video.id, "Video");
                        }}
                      >
                        Suspend
                      </Button>
                    )}

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Trash2
                          className="bg-red-700 text-white rounded-md cursor-pointer"
                          style={{
                            padding: "5px",
                            height: "31px",
                            width: "32px",
                          }}
                          onClick={() => {
                            setdialogType(`delete-vidads`);
                            handleDeleteClient(parseInt(video.id), "Video");
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Delete video</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
          {/* Centered Pagination BELOW cards */}
          <div className="flex justify-center mt-6">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    className={
                      videoAds?.vidsAdsList.hasPreviousPage
                        ? "cursor-pointer"
                        : "pointer-events-none opacity-50 cursor-not-allowed"
                    }
                    tabIndex={videoAds?.vidsAdsList.hasPreviousPage ? 0 : -1}
                    onClick={() => {
                      if (videoAds?.vidsAdsList.hasPreviousPage) {
                        onPageChange(videoAds?.vidsAdsList.pageNumber - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {[...Array(videoAds?.vidsAdsList.totalPages)].map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      className="cursor-pointer"
                      isActive={videoAds?.vidsAdsList.pageNumber === i + 1}
                      onClick={() => onPageChange(i + 1)}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    className={
                      videoAds?.vidsAdsList.hasNextPage
                        ? "cursor-pointer"
                        : "pointer-events-none opacity-50 cursor-not-allowed"
                    }
                    tabIndex={videoAds?.vidsAdsList.hasNextPage ? 0 : -1}
                    onClick={() => {
                      if (videoAds?.vidsAdsList.hasNextPage) {
                        onPageChange(videoAds?.vidsAdsList.pageNumber + 1);
                      }
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      ) : (
        <div>No videos available.</div>
      )}
    </div>
  );
};
export default VideoAdsCard;
