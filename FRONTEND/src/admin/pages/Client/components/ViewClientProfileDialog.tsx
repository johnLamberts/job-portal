import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/helpers/dateFormatter";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import ForeignMapPin from "@/assets/ForeignMapPin.svg";
import {
  getClientPostedJobsById,
  getClientProfileById,
  getClientVideoById,
  saveRemovePost,
} from "@/services/admin/hiringcompanies/hirincompanies-service";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AtSign,
  BadgeCheck,
  Building,
  Globe,
  MapPin,
  Phone,
  Users,
  User,
  BadgeX,
} from "lucide-react";
import { useState, useEffect } from "react";
import JobDetailDialog from "@/applicants/shared/Dialogs/JobDetailDialog";
import { _companyReviewService } from "@/services/applicant/CompanyReviewService";
import { Skeleton } from "@/components/ui/skeleton";
import ProfileCarousel from "@/client/pages/MainAccount/components/Carousel/ProfileCarousel";
import { IMainAccountProfileResponse } from "@/models/clientModels/IClientProfile";
import { ICreateVideoAd } from "@/models/clientModels/VideoManagement/ICreateVideoAd";
import { IBannerModel } from "@/models/clientModels/Banner/IBanner";
import DeleteConfirmationModal from "@/components/AlertDialogs/DialogConfirmation1";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Star } from "@mui/icons-material";
import CompanyReviewStarRating from "@/applicants/shared/CompanyReviewStarRating/CompanyReviewStarRating";
import { FaRegStar, FaStar, FaStarHalfAlt } from "react-icons/fa";
import PostedJobsCard from "./PostedJobsCard";
import { QueryParams } from "@/models/adminModels/queryparams";
import BannerCard from "./BannerCard";
import VideoAdsCard from "./VideoAdsCard";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import DOMPurify from "dompurify";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
type ViewClientProfileDialogProps = {
  open: boolean;
  isOpen: (open: boolean) => void;
  clientId: string;
};
const tailwindColors = [
  "bg-red-100",
  "bg-blue-100",
  "bg-green-100",
  "bg-yellow-100",
  "bg-purple-100",
  "bg-pink-100",
  "bg-indigo-100",
  "bg-teal-100",
  "bg-orange-100",
  "bg-cyan-100",
  "bg-rose-100",
  "bg-emerald-100",
];

const ViewClientProfileDialog = ({
  open,
  isOpen,
  clientId,
}: ViewClientProfileDialogProps) => {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [userVidAd, setuserVidAd] = useState<ICreateVideoAd[]>([]);
  const [userInfo, setuserInfo] =
    useState<IMainAccountProfileResponse | null>();
  const [userBanner, setuserBanner] = useState<IBannerModel[]>([]);
  const [randomColor, setRandomColor] = useState<string>("");
  const [isClientPostedJobOpen, setIsClientPostedJobOpen] =
    useState<boolean>(false);
  const [selectedJob, setSelectedJob] = useState<IJobResponse | null>(null);
  const [deleteDescMsg, setDeleteDescMsg] = useState<string>("");
  const [deleteTitleMsg, setDeleteTitleMsg] = useState<string>("");
  const [dialogType, setdialogType] = useState<string>("");
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState<boolean>(false);
  const [removeId, setremoveId] = useState<number>(0);
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(
    undefined
  );

  const [queryParams, setQueryParams] = useState<QueryParams>({
    page: 1,
    pageSize: 9,
    searchTerm: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [queryParamsBanner, setQueryParamsBanner] = useState<QueryParams>({
    page: 1,
    pageSize: 3,
    searchTerm: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [queryParamsVideoAds, setQueryParamsVideoAds] = useState<QueryParams>({
    page: 1,
    pageSize: 3,
    searchTerm: "",
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const queryClient = useQueryClient();

  const {
    data: _data,
    isLoading,
    error,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["clientProfile", clientId, queryParamsBanner],
    queryFn: () =>
      getClientProfileById({
        clientId: clientId,
        queryParams: queryParamsBanner,
      }),
    staleTime: 5000,
    enabled: !!clientId && !!queryParamsBanner,
  });

  const videoAds = useQuery({
    queryKey: ["clientVideos", clientId, queryParamsVideoAds],
    queryFn: () =>
      getClientVideoById({
        clientId: clientId,
        queryParamsVideo: queryParamsVideoAds,
      }),
    staleTime: 5000,
    enabled: !!clientId && !!queryParamsVideoAds,
  });
  console.log("videoAds", videoAds.data);
  useEffect(() => {
    if (_data) {
      setuserInfo(_data.info);
      setuserBanner(_data.info.companyBanners);
      // setuserVidAd(videoAds.data);
    }
  }, [_data]);

  const {
    data: clientPostedJobsData,
    isLoading: isClientPostedJobsLoading,
    error: clientPostedJobsError,
    isError: isClientPostedJobsError,
    refetch: refetchClientPostedJobs,
  } = useQuery({
    queryKey: ["clientPostedJobs", { clientId, queryParams }],
    queryFn: () => getClientPostedJobsById(clientId, queryParams),
    staleTime: 5000,
    enabled: !!clientId,
  });

  const {
    data: clientReviewData,
    isLoading: isClientReviewDataLoading,
    error: clientReviewDataError,
    isError: isClientReviewDataError,
    refetch: refetchClientReviewData,
  } = useQuery({
    queryKey: ["clientReviews", { clientId, ratingFilter }],
    queryFn: () =>
      _companyReviewService.getCompanyReviewsById(clientId, ratingFilter),
    staleTime: 5000,
    enabled: !!clientId || !!ratingFilter,
  });
  console.log("userBanner", userBanner);
  // const jobColors = useMemo(() => {
  //   return clientPostedJobsData?.items?.reduce(
  //     (acc: Record<string, string>, job: IJobResponse) => {
  //       acc[job.id] =
  //         tailwindColors[Math.floor(Math.random() * tailwindColors.length)];
  //       return acc;
  //     },
  //     {}
  //   );
  // }, [clientPostedJobsData]);

  const handleSuspend = (v: number, str: string) => {
    setremoveId(v);
    setDeleteDescMsg(`Are you sure? you want to Suspend this ${str}?`);
    setDeleteTitleMsg(`Suspend ${str}`);
    setIsDeleteConfirmationOpen(true);
  };
  const handleUnsuspend = (v: number, str: string) => {
    setremoveId(v);
    setDeleteDescMsg(`Are you sure? you want to Unsuspend this ${str}?`);
    setDeleteTitleMsg(`Unsuspend ${str}`);
    setIsDeleteConfirmationOpen(true);
  };
  const handleDeleteClient = (v: number, str: string) => {
    setremoveId(v);
    setDeleteDescMsg(
      `Are you sure you want to delete this ${str}? Once deleted, it will be completely removed from the client's account and website. This action cannot be undone`
    );
    setDeleteTitleMsg(`Delete ${str}`);
    setIsDeleteConfirmationOpen(true);
  };
  const handleconfirmDelete = () => {
    mutSaveRemovePost.mutate({
      removetype: dialogType,
      removeid: removeId,
    });
  };
  const mutSaveRemovePost = useMutation({
    mutationFn: saveRemovePost,
    onMutate: (dt) => {
      const actionMap: Record<string, string> = {
        delete: "deleting",
        suspend: "suspending",
        unsuspend: "unsuspending",
      };

      const targetMap: Record<string, string> = {
        vidads: "video",
        banner: "banner",
        job: "job",
      };

      const actionKey = Object.keys(actionMap).find((key) =>
        dt.removetype.startsWith(key)
      );
      const targetKey = Object.keys(targetMap).find((key) =>
        dt.removetype.includes(key)
      );

      if (actionKey && targetKey) {
        const message = `${actionMap[actionKey]} ${targetMap[targetKey]}...`;
        toast.loading(message, { id: actionKey });
      }
    },
    onSuccess: (dt) => {
      const isJob = dt.removetype.includes("-jobs");
      const isBannerOrVideo =
        dt.removetype.includes("-banner") || dt.removetype.includes("-vidads");

      if (
        isJob &&
        ["delete", "suspend", "unsuspend"].some((act) =>
          dt.removetype.includes(act)
        )
      ) {
        queryClient.refetchQueries({
          queryKey: ["clientPostedJobs", { clientId, queryParams }],
        });
        queryClient.invalidateQueries({
          queryKey: ["clientPostedJobs", { clientId, queryParams }],
        });
      } else if (isBannerOrVideo) {
        queryClient.invalidateQueries({
          queryKey: ["clientProfile", { clientId, queryParamsBanner }],
        });
        queryClient.refetchQueries({
          queryKey: ["clientProfile", { clientId, queryParamsVideoAds }],
        });
        queryClient.invalidateQueries({
          queryKey: ["clientVideos", { clientId, queryParamsVideoAds }],
        });
        queryClient.refetchQueries({
          queryKey: ["clientVideos", { clientId, queryParamsVideoAds }],
        });
        refetch();
      }

      // Show success toast with full context
      const actionMap: Record<string, string> = {
        delete: "Deleted",
        suspend: "Suspended",
        unsuspend: "Unsuspended",
      };

      const targetMap: Record<string, string> = {
        vidads: "Video",
        banner: "Banner",
        job: "Job",
      };

      const actionKey = Object.keys(actionMap).find((key) =>
        dt.removetype.startsWith(key)
      );
      const targetKey = Object.keys(targetMap).find((key) =>
        dt.removetype.includes(key)
      );

      toast.dismiss();

      if (actionKey && targetKey) {
        toast.success(
          `${targetMap[targetKey]} ${actionMap[actionKey]} successfully`
        );
      } else {
        toast.success("Action completed successfully");
      }

      setIsDeleteConfirmationOpen(false);
    },
    onError: (error: object) => {
      // optional: show error toast
    },
  });

  const average = clientReviewData?.averageReview ?? 0;

  return (
    <>
      <TooltipProvider>
        <Dialog open={open} onOpenChange={isOpen}>
          <DialogContent
            className="max-w-[70vw] max-h-[100vh]"
            onPointerDownOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <div
                className="w-full h-[120px]  bg-center bg-cover rounded-md relative border-2 border-green-800 flex justify-center items-center"
                style={{
                  backgroundImage: userInfo?.companyBackgroundImgUrl
                    ? `url('${userInfo?.companyBackgroundImgUrl}')`
                    : "",
                }}
              ></div>
              <DialogTitle>
                <h2 className="scroll-m-20 pb-2 text-3xl font-bold tracking-tight first:mt-0 inline-flex items-center gap-x-2">
                  <Avatar
                    style={{ width: "70px", height: "70px" }}
                    className="cursor-pointer relative mt-2"
                  >
                    <AvatarImage
                      src={userInfo?.companyLogoUrl}
                      alt="@shadcn"
                      className="w-auto h-auto"
                    />
                    <AvatarFallback>AD</AvatarFallback>
                  </Avatar>
                  <div
                    className={
                      userInfo?.membershipType == null
                        ? "mt-1 flex"
                        : "-mt-5 flex"
                    }
                  >
                    {userInfo?.companyName}
                    {userInfo?.verificationStatus === false ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="flex items-center gap-x-1">
                              <BadgeX size={30} className="text-red-400 ml-2" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Unverified</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="flex items-center gap-x-1">
                              <BadgeCheck
                                size={30}
                                className="text-green-400 ml-2"
                              />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="dark:text-white">Verified</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </div>
                </h2>
                {userInfo?.membershipType == null ? (
                  ""
                ) : (
                  <MembershipBadge
                    membershipType={userInfo.membershipType}
                    className="w-[120px] -mt-11 ml-20 absolute"
                  />
                )}
              </DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="about">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="about">About</TabsTrigger>
                <TabsTrigger value="jobs" onClick={() => setEnabled(true)}>
                  Jobs
                </TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              <TabsContent value="about">
                <Card>
                  <ScrollArea
                    className="h-[75vh] w-full rounded-md border p-4"
                    viewportRef={null}
                  >
                    <CardContent className="space-y-2">
                      <div className="grid grid-cols-2 pr-4 pt-4 mb-4">
                        <div className="space-y-4">
                          <div className="flex items-center gap-x-1">
                            <MapPin />
                            <Label>{userInfo?.companyAddress}</Label>
                          </div>
                          {userInfo?.companyForeignAddress == null ||
                          userInfo?.companyForeignAddress == "" ? (
                            ""
                          ) : (
                            <div className="flex gap-x-2 items-center dark:text-wite">
                              <img
                                src={ForeignMapPin}
                                style={{
                                  width: "25px",
                                  height: "25px",
                                }}
                                className="dark:invert dark:brightness-200"
                              />
                              <p className="font-semibold">
                                {userInfo?.companyForeignAddress}
                              </p>
                            </div>
                          )}
                          <div className="flex items-center gap-x-1">
                            <Building />
                            <Label>{userInfo?.industry}</Label>
                          </div>
                          <div className="flex items-center gap-x-1">
                            <Users />
                            <Label>{userInfo?.companySize}</Label>
                          </div>
                        </div>

                        <div>
                          <div className="space-y-4">
                            <div className="flex items-center gap-x-1">
                              <AtSign />
                              <a
                                href={`mailto:${userInfo?.companyEmail}`}
                                className="flex items-center gap-x-1 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                <Label>{userInfo?.companyEmail}</Label>
                              </a>
                            </div>
                            <div className="flex items-center gap-x-1">
                              <Phone />
                              <Label>{userInfo?.phoneNumber}</Label>
                            </div>
                            <div className="flex items-center gap-x-1">
                              <Globe />
                              <a
                                href={
                                  userInfo?.companyWebsite?.startsWith("http")
                                    ? userInfo.companyWebsite
                                    : `https://${userInfo?.companyWebsite}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-x-1 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                <Label>{userInfo?.companyWebsite ?? ""}</Label>
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <h2 className="scroll-m-20 text-2xl font-semibold">
                          About us
                        </h2>
                        <p className="leading-7 [&:not(:first-child)]:mt-4">
                          {!userInfo?.companyDetails ? (
                            <p className="text-xl text-muted-foreground text-center italic">
                              No about us information available.
                            </p>
                          ) : (
                            <span className="text-muted-foreground italic text-center">
                              <BasicTextEditor
                                readonly
                                editorVal={DOMPurify.sanitize(
                                  userInfo?.companyDetails
                                )}
                              />
                            </span>
                          )}
                        </p>
                      </div>

                      <Separator />
                      <div>
                        <h2 className="scroll-m-20 text-2xl font-semibold">
                          Company Photo
                        </h2>
                        <div className="flex justify-center mt-4">
                          {userInfo && userInfo?.companyPhotos.length != 0 ? (
                            <div className="flex justify-center">
                              <ProfileCarousel
                                slides={userInfo?.companyPhotos.map(
                                  (companyPhoto) => ({
                                    url: companyPhoto.companyPhotoUrl,
                                  })
                                )}
                                tagType="img"
                              />
                            </div>
                          ) : (
                            <p className="text-xl text-muted-foreground text-center italic">
                              No photos yet.
                            </p>
                          )}
                        </div>
                      </div>

                      <Separator />
                      <div>
                        <h2 className="scroll-m-20 text-2xl font-semibold">
                          Banner Advertisement
                        </h2>
                        <BannerCard
                          banners={_data?.bannerList ?? null}
                          handleDeleteClient={handleDeleteClient}
                          handleSuspend={handleSuspend}
                          handleUnsuspend={handleUnsuspend}
                          setdialogType={setdialogType}
                          dialogType={dialogType}
                          isLoading={isClientPostedJobsLoading}
                          onPageChange={(page) =>
                            setQueryParamsBanner((prev) => ({ ...prev, page }))
                          }
                        />
                      </div>

                      <Separator />
                      <div>
                        <div className="flex justify-between items-center ">
                          <h2 className="scroll-m-20 text-2xl font-semibold">
                            Video Advertisement
                          </h2>

                          {/* <Link to={"/client/manage-videos"}>
                          <Button variant="default">Post Video Ad</Button>
                        </Link> */}
                        </div>

                        <VideoAdsCard
                          videoAds={videoAds.data ?? null}
                          handleDeleteClient={handleDeleteClient}
                          handleSuspend={handleSuspend}
                          handleUnsuspend={handleUnsuspend}
                          setdialogType={setdialogType}
                          dialogType={dialogType}
                          isLoading={isClientPostedJobsLoading}
                          onPageChange={(page) =>
                            setQueryParamsVideoAds((prev) => ({
                              ...prev,
                              page,
                            }))
                          }
                        />
                      </div>
                    </CardContent>
                  </ScrollArea>
                </Card>
              </TabsContent>

              <TabsContent value="jobs">
                <div>
                  <Card className="pt-2">
                    <h2 className="scroll-m-20 ml-2 text-2xl font-semibold">
                      Posted Jobs
                    </h2>
                    <CardContent className="space-y-4 p-0">
                      <ScrollArea
                        className="h-[75vh] w-full rounded-md border p-2"
                        viewportRef={null}
                      >
                        <PostedJobsCard
                          postedJobs={clientPostedJobsData ?? null}
                          setIsClientPostedJobOpen={setIsClientPostedJobOpen}
                          handleDeleteClient={handleDeleteClient}
                          handleSuspend={handleSuspend}
                          handleUnsuspend={handleUnsuspend}
                          setdialogType={setdialogType}
                          dialogType={dialogType}
                          isLoading={isClientPostedJobsLoading}
                          onPageChange={(page) =>
                            setQueryParams((prev) => ({ ...prev, page }))
                          }
                        />
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="reviews">
                <Card className="p-4">
                  <h2 className="scroll-m-20 ml-2 text-2xl font-semibold">
                    Company Reviews
                  </h2>

                  <CardContent className="space-y-4 p-2">
                    <ScrollArea
                      className="h-auto w-full rounded-md border p-4"
                      viewportRef={null}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-semibold">
                            {average.toFixed(1)}
                          </span>
                          <div className="flex text-yellow-500 text-2xl">
                            {Array.from({ length: 5 }).map((_, index) => {
                              const filled = index + 1 <= average;
                              const half =
                                index + 0.5 <= average && average < index + 1;

                              return (
                                <span key={index}>
                                  {filled ? (
                                    <FaStar />
                                  ) : half ? (
                                    <FaStarHalfAlt />
                                  ) : (
                                    <FaRegStar />
                                  )}
                                </span>
                              );
                            })}
                            <span className="text-muted-foreground font-semibold text-2xl ml-1">
                              ({clientReviewData?.count}{" "}
                              {clientReviewData?.count === 1
                                ? "review"
                                : "reviews"}
                              )
                            </span>
                          </div>
                        </div>

                        <CompanyReviewStarRating
                          ratingFilter={ratingFilter}
                          setRatingFilter={setRatingFilter}
                        />
                      </div>

                      {isClientReviewDataLoading ? (
                        <div className="flex flex-col space-y-3">
                          <Skeleton className="h-[125px] w-[250px] rounded-xl" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-[250px]" />
                            <Skeleton className="h-4 w-[200px]" />
                          </div>
                        </div>
                      ) : clientReviewData?.companyReviews?.length > 0 ? (
                        <CardContent className="space-y-2">
                          {clientReviewData?.companyReviews?.map((review) => (
                            <Card key={review.reviewId}>
                              <CardContent>
                                <div className="grid grid-cols-2 pt-2">
                                  <div className="flex">
                                    <User className="mr-1"></User>
                                    {review.userName}
                                  </div>
                                  <div>
                                    <div className="text-sm flex font-semibold justify-end">
                                      <span className="text-lg font-bold text-yellow-500">
                                        Rating:
                                      </span>{" "}
                                      <div className="flex mt-0 ml-1">
                                        {Array.from({
                                          length: review.rating,
                                        }).map((_, index) => (
                                          <Star
                                            key={index}
                                            className="text-yellow-500 w-5 h-5"
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <div className="mt-3 mb-2 border-l-2 pl-6 italic w-full">
                                    {review.message.length > 500
                                      ? `${review.message.slice(0, 500)}...`
                                      : review.message}
                                  </div>
                                  - {formatDate(review.createDate)}
                                </div>
                                {/* <p className="text-sm text-muted-foreground italic">
                                    Creation of review:{" "}
                                    {formatDate(review.createDate)}
                                  </p> */}
                              </CardContent>
                            </Card>
                          ))}
                        </CardContent>
                      ) : (
                        <div className="flex items-center justify-center h-full min-h-[10px] text-gray-500">
                          <h1 className="scroll-m-20 text-4xl font-bold tracking-tight lg:text-5xl">
                            No reviews found.
                          </h1>
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
        <JobDetailDialog
          isOpen={isClientPostedJobOpen}
          jobIdToView={selectedJob ? selectedJob.id : null}
          onOpenChange={setIsClientPostedJobOpen}
        />
        {isDeleteConfirmationOpen && (
          <DeleteConfirmationModal
            title={deleteTitleMsg}
            description={deleteDescMsg}
            isOpen={isDeleteConfirmationOpen}
            onOpenChange={setIsDeleteConfirmationOpen}
            onConfirm={handleconfirmDelete}
            confirmString={
              dialogType.includes("delete-")
                ? "Delete"
                : dialogType.includes("unsuspend-")
                ? "Unsuspend"
                : "Suspend"
            }
          />
        )}

        {/* <ViewPostedJobDetailsDialog
        job={selectedJob ? [selectedJob] : null}
        open={isClientPostedJobOpen}
        isOpen={setIsClientPostedJobOpen}
      /> */}
      </TooltipProvider>
    </>
  );
};

export default ViewClientProfileDialog;
