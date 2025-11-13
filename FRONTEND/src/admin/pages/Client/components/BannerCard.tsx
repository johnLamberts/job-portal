import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
import { IBannerModel } from "@/models/clientModels/Banner/IBanner";
import { format } from "date-fns";
import { Trash2, Undo } from "lucide-react";
import { useState } from "react";

type BannerCardProps = {
  banners: IBannerModel[] | null;
  handleDeleteClient: (id: number, str: string) => void;
  handleSuspend: (id: number, str: string) => void;
  handleUnsuspend: (id: number, str: string) => void;
  setdialogType: (type: string) => void;
  dialogType: string;
  isLoading: boolean;
  onPageChange: (page: number) => void;
};
export const BannerCard = ({
  banners,
  isLoading,
  handleSuspend,
  handleUnsuspend,
  handleDeleteClient,
  setdialogType,
  onPageChange,
}: BannerCardProps) => {
  console.log("banners", banners);
  const [selectedJob, setSelectedJob] = useState<IBannerModel | null>(null);
  const [bannerList, setbannerList] = useState<IBannerModel[]>(
    Array.isArray(banners) ? banners : []
  );
  useReactQuerySubscription<IBannerModel[]>({
    methodName: "ReceiveUpdatedBanner",
    stateUpdate: (res) => {
      setbannerList((prevItems) => {
        console.log("prevItems at update:", prevItems);
        let updated = [...(Array.isArray(prevItems) ? prevItems : [])];
        if (res.eventResponseType === "UPDATE") {
          console.log("RES:", res);
          console.log("PrevItems:", updated);
          //const isExists = updated.find((item) => item.id === res.bannerId);
          const exists = updated.some((item) => item.id === res.bannerId);
          if (exists) {
            updated = updated.map((item) =>
              item.id === res.bannerId
                ? { ...item, isSuspended: res.isSuspended }
                : item
            );
          } else {
            updated = [res, ...updated];
          }
        }
        if (res.eventResponseType === "DELETE") {
          updated = updated.filter((item) => item.id !== res.bannerId);
        }
        return updated;
      });
    },
  });
  return (
    <div>
      {isLoading ? (
        <div>Loading...</div>
      ) : banners && Object.keys(banners).length > 0 ? (
        <div>
          {/* Grid of banners */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {banners.items?.map((banner: IBannerModel) => (
              <Card key={banner.id} className="border-black-500 shadow-md mb-7">
                <CardContent className="p-4">
                  <div className="h-[300px] w-full flex justify-center">
                    <img
                      src={banner.filePath}
                      className="rounded-lg border border-border w-auto h-auto"
                      alt={banner.bannerName}
                    />
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="uppercase tracking-wide text-sm font-bold text-gray-700">
                        Banner name
                      </p>
                      <p
                        className="text-2xl text-gray-900 truncate max-w-[250px]"
                        title={banner.bannerName}
                      >
                        {banner.bannerName}
                      </p>
                    </div>
                    <div>
                      <p className="uppercase tracking-wide text-sm font-bold text-gray-700">
                        Views
                      </p>
                      <p className="text-2xl text-gray-900">
                        {banner?.view_count ?? 0}
                      </p>
                    </div>
                  </div>

                  {/* Status + Duration */}
                  <div className="flex py-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold">Status:</span>
                      {banner.isSuspended ? (
                        <span className="text-black font-semibold bg-yellow-400 rounded-md ml-1 px-2 py-1">
                          Suspended
                        </span>
                      ) : banner.isExpired ? (
                        <span className="text-black font-semibold bg-red-400 rounded-md ml-1 px-2 py-1">
                          Expired
                        </span>
                      ) : (
                        <span className="text-black font-semibold bg-green-300 rounded-md ml-1 px-2 py-1">
                          Active
                        </span>
                      )}
                    </div>

                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold">
                        Duration: {banner.period_no}{" "}
                        {Number(banner.period_no) === 1 ? "Month" : "Months"}
                      </span>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="flex py-4 border-t border-gray-300 text-gray-700 text-[12px]">
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold">
                        Start date: {format(banner.valid_from, "MM/dd/yyyy")}
                      </span>
                    </div>
                    <div className="flex-1 inline-flex items-center">
                      <span className="text-gray-900 font-bold">
                        Expiry date: {format(banner.valid_to, "MM/dd/yyyy")}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex justify-end">
                  <div className="flex items-center justify-between w-full">
                    {banner.isSuspended ? (
                      <Button
                        className="bg-green-500 hover:bg-green-400 text-black px-5 py-2 rounded-full flex items-center gap-2"
                        onClick={() => {
                          setdialogType(`unsuspend-banner`);
                          handleUnsuspend(banner.id, "Banner");
                        }}
                      >
                        <Undo size={18} />
                        Unsuspend
                      </Button>
                    ) : banner.isExpired ? (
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
                          setdialogType(`suspend-banner`);
                          handleSuspend(banner.id, "Banner");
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
                            setdialogType(`delete-banner`);
                            handleDeleteClient(banner.id, "Banner");
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Delete banner</p>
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
                      banners.hasPreviousPage
                        ? "cursor-pointer"
                        : "pointer-events-none opacity-50 cursor-not-allowed"
                    }
                    tabIndex={banners.hasPreviousPage ? 0 : -1}
                    onClick={() => {
                      if (banners.hasPreviousPage) {
                        onPageChange(banners.pageNumber - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {[...Array(banners?.totalPages)].map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      className="cursor-pointer"
                      isActive={banners?.pageNumber === i + 1}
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
                      banners?.hasNextPage
                        ? "cursor-pointer"
                        : "pointer-events-none opacity-50 cursor-not-allowed"
                    }
                    tabIndex={banners?.hasNextPage ? 0 : -1}
                    onClick={() => {
                      if (banners?.hasNextPage) {
                        onPageChange(banners?.pageNumber + 1);
                      }
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      ) : (
        <div>No banners available.</div>
      )}
    </div>
  );
};
export default BannerCard;
