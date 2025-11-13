import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  BadgeX,
  Building,
  Camera,
  Edit,
  Image,
  Mail,
  MapPin,
  Phone,
  Users,
  Verified,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import ForeignMapPin from "@/assets/ForeignMapPin.svg";
import { Link, useNavigate } from "react-router-dom";
import "./components/embla.css";
import { lazy, Suspense, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

import ContactDetailsDialogModal from "./components/ContactDetailsDialogModal";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import CompanyAboutContent from "./components/CompanyAboutContent";
import UploadPhotoDialog, {
  IAspectRatio,
} from "@/components/UploadPhotoDialog/UploadPhotoDialog";
import { toast } from "sonner";
import ProfileCarousel from "./components/Carousel/ProfileCarousel";
import Banner from "./components/Banner";
import { AxiosError } from "axios";
import UpdateCompanyPhotosDialog from "./components/UpdateCompanyPhotosDialog";
import ActiveCredits from "../Dashboard/components/ActiveCredits";
import ImagePreviewDialog from "@/applicants/shared/Dialogs/ImagePreviewDialog";
import { getMembershipBadge } from "@/client/shared/app-sidebar";
import LogoForMembershipDialog from "./components/LogoForMembershipDialog";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import DOMPurify from "dompurify";
import { Web } from "@mui/icons-material";

// Lazy Loaded Imports
const PostedJobs = lazy(() => import("./components/PostedJobs"));
const CompanyReviews = lazy(() => import("./components/CompanyReviews"));

// img fallbacks
const logoFallback =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQMAAADCCAMAAAB6zFdcAAAAOVBMVEXc3t+rrrDm6Ojp6+vBxMWoq63GyMm7vr/h4+PMzs+wsrSsr7Hk5uamqqzS1NXa3N21uLrV19jJy82x7kSdAAADrUlEQVR4nO2cXYNCQBRAcQ2SQv//x662aDBsSq1rznnooW2V0+R+zJggAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQSpE1FEX0SYrrmxTZf5/qJM1HFCkPSRynFvFC0gmqhjQ+BCJRtGUHUh/NldDCLCScw5hTfpYtO5DzafYM1sGkW3ZQzH+Jq0motutADt9xEJrkv091EklxIJX9Of+8vu3TQd59yDydC3OvUYVGgYNj66BuEoX1iRKzfQft1xTIZ5JEiY0WB+mHFERRqcWBuXzMQabGwRkHOFjLwT0UeOxAgkOTXcSXMuodyyMHUle/SWbzkB/sg+lxcHjXgV13NEXi43DeOCjyQZ2R+eegGpVaXYvSEweSjBSYLvH0xEHmKLhN6ZUDxzCwBoInDvKxggavxkHk7EybwCcHgbP/ZmqfHJRuB/dD+uFgYhycfRoH7mmaNjj64cAdF0zhlQNXfhBWXuUH7jyx7v9x7w7a/rlrGOzIgUg06pJZHIcKTFc878WBFPFtIcUU2VBB2b12Jw4k+J02PKXTr8jsJoo5lnvrI0mbCJpqRtTleJuzbh6T3hDZhYPHQJ+TIFEdV3lexedCaV95zoGVApnZeUlxTTAocJD/5aC/UsXES4PoDhwMY/8pWShBvwM5D9OfpVPU6h1IOe4RnZbNSal3MMx9bhLqJRLUO3B3S60s8M54unkvDiYXLw5WL0l0SZNiwoJuB+6+wI3Mfl3dpNImHA2OHTgYhwSL40NCq8q4LxOaHYi7XdySdxK6H8z4MqHdQTbqCQwlXP+lVzA6FzlqduAOCfbPoWyiwbn/XKbSQeh28Mx6dpPGw6UXx7EEtQ7mQoJtYfRMPro9TKuD12/wMflOHIh79uw5CZW+/oHLQfGyAYcEnQ4m1lQ8LaHfa1Lp4O1bnPq9Jo0OngwJsxLsXtP2HURDB7NVwtMSrF6TPgfvhARbwmNc6XNQ/FElPC2ha7ipcyDjRbevSmgraW0OXJPoL0sotazJ6jlY9+bneyWty4HUK9/om+lzsE5IsPitpHU5WCkkWFwraT0OElkvJDy4VtJqHITpmiHBklApclB9aD8Mk+pxsP61oJMQanHwcXCAAxzgQIODL22PtGkH39gtDQc4wIEOB19SsGkH782r7cJBb988Xx1c2D/ReV+ebw6+tZHmlh24l2V75kDKpbspv8Z2HVx3Aa+Xbqv9Euf/PlUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAJfwAswdQEoubC4AAAAAASUVORK5CYII=";
const coverPhotoFallBack =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQMAAADCCAMAAAB6zFdcAAAAOVBMVEXc3t+rrrDm6Ojp6+vBxMWoq63GyMm7vr/h4+PMzs+wsrSsr7Hk5uamqqzS1NXa3N21uLrV19jJy82x7kSdAAADrUlEQVR4nO2cXYNCQBRAcQ2SQv//x662aDBsSq1rznnooW2V0+R+zJggAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQSpE1FEX0SYrrmxTZf5/qJM1HFCkPSRynFvFC0gmqhjQ+BCJRtGUHUh/NldDCLCScw5hTfpYtO5DzafYM1sGkW3ZQzH+Jq0motutADt9xEJrkv091EklxIJX9Of+8vu3TQd59yDydC3OvUYVGgYNj66BuEoX1iRKzfQft1xTIZ5JEiY0WB+mHFERRqcWBuXzMQabGwRkHOFjLwT0UeOxAgkOTXcSXMuodyyMHUle/SWbzkB/sg+lxcHjXgV13NEXi43DeOCjyQZ2R+eegGpVaXYvSEweSjBSYLvH0xEHmKLhN6ZUDxzCwBoInDvKxggavxkHk7EybwCcHgbP/ZmqfHJRuB/dD+uFgYhycfRoH7mmaNjj64cAdF0zhlQNXfhBWXuUH7jyx7v9x7w7a/rlrGOzIgUg06pJZHIcKTFc878WBFPFtIcUU2VBB2b12Jw4k+J02PKXTr8jsJoo5lnvrI0mbCJpqRtTleJuzbh6T3hDZhYPHQJ+TIFEdV3lexedCaV95zoGVApnZeUlxTTAocJD/5aC/UsXES4PoDhwMY/8pWShBvwM5D9OfpVPU6h1IOe4RnZbNSal3MMx9bhLqJRLUO3B3S60s8M54unkvDiYXLw5WL0l0SZNiwoJuB+6+wI3Mfl3dpNImHA2OHTgYhwSL40NCq8q4LxOaHYi7XdySdxK6H8z4MqHdQTbqCQwlXP+lVzA6FzlqduAOCfbPoWyiwbn/XKbSQeh28Mx6dpPGw6UXx7EEtQ7mQoJtYfRMPro9TKuD12/wMflOHIh79uw5CZW+/oHLQfGyAYcEnQ4m1lQ8LaHfa1Lp4O1bnPq9Jo0OngwJsxLsXtP2HURDB7NVwtMSrF6TPgfvhARbwmNc6XNQ/FElPC2ha7ipcyDjRbevSmgraW0OXJPoL0sotazJ6jlY9+bneyWty4HUK9/om+lzsE5IsPitpHU5WCkkWFwraT0OElkvJDy4VtJqHITpmiHBklApclB9aD8Mk+pxsP61oJMQanHwcXCAAxzgQIODL22PtGkH39gtDQc4wIEOB19SsGkH782r7cJBb988Xx1c2D/ReV+ebw6+tZHmlh24l2V75kDKpbspv8Z2HVx3Aa+Xbqv9Euf/PlUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAJfwAswdQEoubC4AAAAAASUVORK5CYII=";

type Props = {};

const MainAccount = (props: Props) => {
  const navigate = useNavigate();

  const [isPhotoUploadDialogOpen, setIsPhotoUploadDialogOpen] = useState(false);
  const [isUpdatePhotoDialogOpen, setIsUpdatePhotoDialogOpen] = useState(false);

  const [isLogoForMembershipDialogOpen, setIsLogoForMembershipDialogOpen] =
    useState(false);

  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null); // fall back image
  const [uploadedCoverPhoto, setUploadedCoverPhoto] =
    useState(coverPhotoFallBack); // fall back image

  const [aspectRatio, setAspectRatio] = useState<IAspectRatio | undefined>(
    undefined
  );

  const [photoUploadingPurpose, setPhotoUploadingPurpose] = useState<
    "Logo" | "Background Picture"
  >("Logo");

  const [isMultiplePhotoUploadDialogOpen, setIsMultiplePhotoUploadDialogOpen] =
    useState(false);

  const [isContactDetailDialogOpen, setIsContactDetailDialogOpen] =
    useState(false);

  const [isAboutDialogOpen, setIsAboutDialogOpen] = useState(false);

  const [isBannerPreviewOpen, setIsBannerPreviewOpen] = useState(false);
  const [bannerToPreview, setBannerToPreview] = useState<string | null>(null);

  const handlePreviewBanner = (selectedBannerToPreview: string) => {
    setIsBannerPreviewOpen(true);
    setBannerToPreview(selectedBannerToPreview);
  };

  const queryClient = useQueryClient();

  // For uploading logo
  const uploadLogoMutation = useMutation({
    mutationFn: _clientProfileService.updateLogo,
    onSuccess: (response) => {
      toast.success("Upload Successfully");
      queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });
      queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });
      setIsPhotoUploadDialogOpen(false);
    },
  });

  // For uploading background image
  const uploadBackgroundImgMutation = useMutation({
    mutationFn: _clientProfileService.updateBackgroundImage,
    onSuccess: (response) => {
      toast.success("Upload Successfully");
      queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });

      queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });

      setIsPhotoUploadDialogOpen(false);
    },
  });

  const companyPhotosUploadMutation = useMutation({
    mutationFn: _clientProfileService.addCompanyPhotos,
    onSuccess: (response) => {
      toast.success("Uploaded successfully!");
      queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });

      queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });

      setIsMultiplePhotoUploadDialogOpen(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleAddCompanyPhotos = (filesToUpload: FormData) => {
    if (filesToUpload) {
      companyPhotosUploadMutation.mutate(filesToUpload);
    }
  };

  const handleUploadFile = (file?: File) => {
    const formData: FormData = new FormData();

    if (file && photoUploadingPurpose == "Logo") {
      formData.append("photoToUpload", file);
      uploadLogoMutation.mutate(formData);
    }

    if (file && photoUploadingPurpose == "Background Picture") {
      formData.append("photoToUpload", file);
      uploadBackgroundImgMutation.mutate(formData);
    }
  };

  const handleSuccessfulUploadOfMembershipLogo = async (newLogoUrl: string) => {
    await queryClient.invalidateQueries({ queryKey: ["companyMainProfile"] });
    await queryClient.refetchQueries({ queryKey: ["companyMainProfile"] });

    setIsLogoForMembershipDialogOpen(false);
  };

  const {
    data: companyProfile,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _clientProfileService.getMainProfile(),
    queryKey: ["companyMainProfile"],
    refetchOnWindowFocus: false,
  });

  return (
    <div className="grid grid-cols-mainprofile-grid gap-3 p-3">
      {/* Main Account Profile Panel */}
      {isLoading && <div>Loading...</div>}

      {companyProfile && (
        <ScrollArea
          className="h-[calc(100vh-85px)] bg-background border border-border rounded-md shadow-sm"
          viewportRef={null}
        >
          {/* Company Background Photo */}

          <div
            className="w-full h-[120px]  bg-center bg-cover rounded-md relative border-2 border-green-800 flex justify-center items-center"
            style={{
              backgroundImage: companyProfile.companyBackgroundImgUrl
                ? `url('${companyProfile.companyBackgroundImgUrl}')`
                : "",
            }}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={"outline"}
                    size={"icon"}
                    className="absolute bottom-[5px] right-[5px] opacity-60 hover:opacity-90 hover:cursor-pointer"
                    onClick={() => {
                      setPhotoUploadingPurpose("Background Picture");
                      if (companyProfile.companyBackgroundImgUrl) {
                        setUploadedCoverPhoto(
                          companyProfile.companyBackgroundImgUrl
                        );
                      }
                      setAspectRatio({ w: "full", h: 120, unit: "px" });
                      setIsPhotoUploadDialogOpen(true);
                    }}
                  >
                    <Edit />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Change Background</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {companyProfile.companyBackgroundImgUrl == null && (
              <div className="text-muted-foreground italic text-sm flex items-center justify-center gap-x-2">
                <Image className="text-muted-foreground" />
                <p>Upload a background image</p>
              </div>
            )}
          </div>

          {/* Company Logo */}
          <div className="flex items-center gap-2 p-4">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar
                    style={{ width: "60px", height: "60px" }}
                    className="cursor-pointer relative"
                    onClick={() => {
                      setIsPhotoUploadDialogOpen(true);
                      if (companyProfile.companyLogoUrl) {
                        setUploadedLogo(companyProfile?.companyLogoUrl || "");
                      }
                      setAspectRatio({ w: 8, h: 8, unit: "px" });
                      setPhotoUploadingPurpose("Logo");
                    }}
                  >
                    <AvatarImage
                      src={companyProfile?.companyLogoUrl}
                      alt="@shadcn"
                      className="w-auto h-auto"
                    />
                    <AvatarFallback>AD</AvatarFallback>
                    <Camera className="text-primary w-4 absolute bottom-0 right-0" />
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Change Logo</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <div className="flex flex-col gap-2 sticky top-0 z-30 bg-background p-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-2xl font-bold text-foreground">
                  {companyProfile.companyName}
                </h3>

                <div className="flex items-center gap-x-1">
                  {companyProfile.verificationStatus ? (
                    <>
                      <Verified size={24} className="text-primary" />
                      <CardDescription className="font-medium text-base text-primary">
                        Verified
                      </CardDescription>
                    </>
                  ) : (
                    <>
                      <BadgeX size={24} className="text-muted-foreground" />
                      <Link to={"/client/account-verification"}>
                        <CardDescription className="font-medium text-base text-muted-foreground hover:underline cursor-pointer">
                          Not Verified
                        </CardDescription>
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <h3 className="font-bold text-foreground">
                {companyProfile.companyForeignName
                  ? ""
                  : "(" + companyProfile.companyForeignName + ")"}
              </h3>
            </div>
          </div>

          <Tabs defaultValue="about" className="w-full px-4">
            <TabsList className="grid w-full md: grid-cols-3">
              <TabsTrigger value={"about"}>About</TabsTrigger>
              <TabsTrigger value={"jobs"}>Jobs</TabsTrigger>
              <TabsTrigger value={"reviews"}>Reviews</TabsTrigger>
            </TabsList>

            <TabsContent value="about">
              <div className="flex flex-col gap-y-4 p-4">
                <section className="flex flex-col gap-y-4">
                  <div className="flex justify-between items-start ">
                    {/* Company Information */}
                    <div className="flex w-[70%] justify-between">
                      <div className="flex flex-col gap-y-3">
                        <div className="flex gap-x-2 items-center">
                          <MapPin />
                          <p className="font-semibold">
                            {companyProfile.companyAddress}
                          </p>
                        </div>
                        {companyProfile.companyForeignAddress && (
                          <div className="flex gap-x-2 items-center">
                            <img
                              src={ForeignMapPin}
                              style={{
                                width: "25px",
                                height: "25px",
                              }}
                            />
                            <p className="font-semibold">
                              {companyProfile.companyForeignAddress}
                            </p>
                          </div>
                        )}

                        <div className="flex gap-x-2 items-center">
                          <Building />
                          <p className="font-semibold">
                            {companyProfile.industry}
                          </p>
                        </div>

                        <div className="flex gap-x-2 items-center">
                          <Users />
                          <p className="font-semibold">
                            {companyProfile.companySize}
                          </p>
                        </div>
                      </div>

                      {/* Company Contact Details */}
                      <div className="flex flex-col gap-y-3">
                        <div className="flex gap-x-2 items-center">
                          <Web />
                          <p className="font-semibold text-blue-700 underline">
                            <a
                              href={`https://${companyProfile.companyWebsite}`}
                              target="_blank"
                            >
                              {companyProfile.companyWebsite}
                            </a>
                          </p>
                        </div>
                        <div className="flex gap-x-2 items-center">
                          <Mail />
                          <p className="font-semibold">
                            {companyProfile.companyEmail}
                          </p>
                        </div>

                        <div className="flex gap-x-2 items-center">
                          <Phone />
                          <p className="font-semibold">
                            <span className="text-muted-foreground">Tel:</span>{" "}
                            ({companyProfile.countryCode}){" "}
                            {companyProfile.phoneNumber}
                          </p>
                        </div>

                        <div className="flex gap-x-2 items-center">
                          <Phone />
                          <p className="font-semibold">
                            <span className="text-muted-foreground">
                              Company contact number:
                            </span>{" "}
                            {companyProfile.landline}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Button
                      size={"icon"}
                      variant={"ghost"}
                      onClick={() => setIsContactDetailDialogOpen(true)}
                    >
                      <Edit />
                    </Button>
                  </div>
                </section>

                <Separator className="my-4" />

                {/* About us */}
                <section className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold">About Us</h3>
                    <Button
                      size={"icon"}
                      variant={"ghost"}
                      onClick={() => setIsAboutDialogOpen(true)}
                    >
                      <Edit />
                    </Button>
                  </div>

                  <div className="w-[90%] space-y-3 text-muted-foreground  whitespace-pre-wrap break-words">
                    <BasicTextEditor
                      readonly
                      editorVal={DOMPurify.sanitize(
                        companyProfile.companyDetails
                      )}
                    />
                  </div>
                </section>

                <Separator className="my-4" />

                {/* Company Photos Section */}
                <section>
                  <div className="flex justify-between items-center ">
                    <h3 className="text-xl font-semibold ">Company Photos</h3>
                    <div>
                      <Button
                        variant="ghost"
                        // onClick={() => setIsMultiplePhotoUploadDialogOpen(true)}
                        onClick={() => setIsUpdatePhotoDialogOpen(true)}
                      >
                        <Edit />
                      </Button>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    {companyProfile.companyPhotos.length ? (
                      <div className="w-4/5">
                        <ProfileCarousel
                          slides={companyProfile.companyPhotos.map(
                            (companyPhoto) => ({
                              url: companyPhoto.companyPhotoUrl,
                            })
                          )}
                          tagType="img"
                        />
                      </div>
                    ) : (
                      <div className="flex justify-center items-center">
                        <p className="text-muted-foreground italic text-center">
                          No posted photos yet.
                        </p>
                      </div>
                    )}
                  </div>
                </section>

                {/* Posted Banner Ads Section */}
                <Separator className="my-4" />
                <section className="space-y-4">
                  <div className="flex justify-between items-center ">
                    <h3 className="text-xl font-semibold ">
                      Banner Advertisement
                    </h3>
                    <Link to={"/client/manage-banners"}>
                      <Button variant="default">Post Banner Ads</Button>
                    </Link>
                  </div>

                  {/* <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8"> */}
                  <div className="flex flex-wrap items-center  gap-x-4 gap-y-8">
                    {companyProfile.companyBanners.map((banner) => (
                      <Banner
                        key={banner.bannerImageUrl}
                        imgUrl={banner.bannerImageUrl}
                        onPreview={handlePreviewBanner}
                      />
                    ))}
                  </div>
                  {!companyProfile.companyBanners.length && (
                    <div className="flex justify-center items-center">
                      <p className="text-muted-foreground italic text-center">
                        No posted banners yet.
                      </p>
                    </div>
                  )}
                </section>

                <Separator className="my-4" />

                <section className="space-y-4">
                  <div className="flex justify-between items-center ">
                    <h3 className="text-xl font-semibold   ">
                      Video Advertisement
                    </h3>

                    <Link to={"/client/manage-videos"}>
                      <Button variant="default">Post Video Ad</Button>
                    </Link>
                  </div>

                  <div className="flex justify-center">
                    {companyProfile.companyVideoAds.length ? (
                      <div className="w-4/5">
                        <ProfileCarousel
                          slides={companyProfile.companyVideoAds.map(
                            (companyVideoAd) => ({
                              url: companyVideoAd.companyVideoAdUrl,
                              videoID: companyVideoAd.videoID,
                            })
                          )}
                          tagType="vid"
                        />
                      </div>
                    ) : (
                      <div className="flex justify-center items-center">
                        <p className="text-muted-foreground italic text-center">
                          No posted video yet.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </TabsContent>

            <TabsContent value="jobs">
              <Suspense fallback={<div> leton Coming out soon!</div>}>
                <PostedJobs />
              </Suspense>
            </TabsContent>

            <TabsContent value="reviews">
              <Suspense fallback={<div>Loading Skeleton Coming out soon!</div>}>
                <CompanyReviews />
              </Suspense>
            </TabsContent>
          </Tabs>
        </ScrollArea>
      )}

      <div className="flex flex-col gap-y-4">
        {companyProfile?.membershipType && (
          <section>
            <Card className="bg-white">
              <CardContent className="p-3">
                {/* <CardTitle className="text-green-600 mb-5">
                
              </CardTitle> */}
                <div className="mb-5 flex justify-start">
                  {getMembershipBadge(companyProfile?.membershipType)}
                </div>

                <div className="flex justify-center mb-5">
                  <img
                    src={
                      companyProfile.membershipLogoToShowcase ?? logoFallback
                    }
                    className="h-[5rem] w-auto rounded"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button
                  type="button"
                  onClick={() => {
                    setIsLogoForMembershipDialogOpen(true);
                  }}
                >
                  {companyProfile.membershipLogoToShowcase ? "Change" : "Add"}{" "}
                  Logo
                </Button>
              </CardFooter>
            </Card>
          </section>
        )}

        <ActiveCredits />
      </div>
      <ContactDetailsDialogModal
        isOpen={isContactDetailDialogOpen}
        onOpenChange={setIsContactDetailDialogOpen}
      />
      <UpdateCompanyPhotosDialog
        companyPhotos={companyProfile?.companyPhotos ?? []}
        isOpen={isUpdatePhotoDialogOpen}
        onOpenChange={setIsUpdatePhotoDialogOpen}
      />

      <UploadPhotoDialog
        dialogTitle={photoUploadingPurpose}
        isOpen={isPhotoUploadDialogOpen}
        onOpenChange={setIsPhotoUploadDialogOpen}
        isUploading={
          uploadBackgroundImgMutation.isPending || uploadLogoMutation.isPending
        }
        currentImgUrl={
          photoUploadingPurpose == "Logo" ? uploadedLogo : uploadedCoverPhoto
        }
        aspectRatio={aspectRatio}
        imgFallBack={
          photoUploadingPurpose == "Logo" ? logoFallback : coverPhotoFallBack
        }
        isBackground={
          photoUploadingPurpose === "Background Picture" ? true : false
        }
        onUpload={handleUploadFile}
        onClear={function (): void {
          console.log("will call delete endpoint");
        }}
        dialogClassName={
          photoUploadingPurpose == "Logo" ? "min-w-md" : "min-w-[900px]"
        }
        imgPreviewClassName={
          photoUploadingPurpose == "Logo"
            ? "rounded-full h-28 w-28"
            : "h-28 w-full"
        }
      />

      <LogoForMembershipDialog
        isOpen={isLogoForMembershipDialogOpen}
        onOpenChange={setIsLogoForMembershipDialogOpen}
        currentImgUrl={companyProfile?.membershipLogoToShowcase ?? null}
        onSuccessfulUpload={handleSuccessfulUploadOfMembershipLogo}
      />

      <CompanyAboutContent
        isOpen={isAboutDialogOpen}
        onOpenChange={setIsAboutDialogOpen}
      />

      <ImagePreviewDialog
        isOpen={isBannerPreviewOpen}
        onOpenChange={setIsBannerPreviewOpen}
        bannerPath={bannerToPreview}
        previewType="Company Banner"
      />
    </div>
  );
};

export default MainAccount;
