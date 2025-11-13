import ImagePreviewDialog from "@/applicants/shared/Dialogs/ImagePreviewDialog";
import ProfileCarousel from "@/client/pages/MainAccount/components/Carousel/ProfileCarousel";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";
import { Card, CardHeader, CardDescription, CardFooter, CardContent } from "@/components/ui/card";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";
import { AvatarImage, AvatarFallback, Avatar } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useScroll, animated } from "@react-spring/web";
import { CircleArrowUp, Verified, BadgeX, MapPin, Building, Users, Globe, Building2, Map as MapIcon } from "lucide-react";
import {
  ComponentProps,
  Suspense,
  useRef,
  useState,
  useMemo,
  memo,
  useCallback,
} from "react";
import CompanyReviews from "./CompanyReviews";
import PostedJobs from "./PostedJobs";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import Banner from "@/client/pages/MainAccount/components/Banner";
import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
import { usePrefetchCompanyJobs } from "../hooks/usePrefetchCompanyJobs";
import ForeignMapPin from "@/assets/ForeignMapPin.svg"



const TabContentSkeleton = () => (
  <div className="space-y-4 p-4">
    <Skeleton className="h-8 w-1/3" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <Skeleton className="h-4 w-4/6" />
    <Skeleton className="h-32 w-full mt-4" />
  </div>
);

const CompanyInfoItem = memo(({ icon: Icon, children }: { icon: any; children: React.ReactNode }) => (
  <div className="flex gap-x-2 items-start sm:items-center">
    <Icon className="min-w-5 sm:min-w-6 mt-0.5 sm:mt-0 flex-shrink-0" size={20} />
    <p className="font-semibold text-xs sm:text-sm md:text-base break-words">{children}</p>
  </div>
));

CompanyInfoItem.displayName = "CompanyInfoItem";

const SectionHeader = memo(({ title }: { title: string }) => (
  <div className="flex justify-between items-center">
    <h3 className="text-base sm:text-lg md:text-xl font-semibold">{title}</h3>
  </div>
));

SectionHeader.displayName = "SectionHeader";

const EmptyState = memo(({ message }: { message: string }) => (
  <div className="flex justify-center items-center py-8">
    <p className="text-muted-foreground italic text-center text-sm sm:text-base">{message}</p>
  </div>
));

EmptyState.displayName = "EmptyState";

type Props = ComponentProps<"div"> & {
  selectedCompany: IHiringCompaniesResponse;
};

const CompanyDetails = ({ selectedCompany, ...rest }: Props) => {
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);
  const [imageToPreview, setImageToPreview] = useState<{
    imgUrl: string;
    previewType: "Company Photo" | "Company Banner";
  } | null>(null);
  const [bannerName, setBannerName] = useState<string>();

  const containerRef = useRef<HTMLDivElement>(null!);
  const topRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ container: containerRef });
  const AnimatedButton = animated(Button);
  const translateY = scrollYProgress.to([0, 5], [0, 100]);


  usePrefetchCompanyJobs(selectedCompany.companyId);

  

  // Memoize all computed values
  const companyInitials = useMemo(() => {
    const words = selectedCompany.companyName.split(" ");
    const firstInitial = words[0]?.[0]?.toUpperCase() || "";
    const secondInitial = words[1]?.[0]?.toUpperCase() || words[0]?.[1]?.toUpperCase() || "";
    return `${firstInitial}${secondInitial}`;
  }, [selectedCompany.companyName]);

  const backgroundImageStyle = useMemo(
    () => ({
      backgroundImage:
        selectedCompany.companyBackgroundImg != null
          ? `url('${selectedCompany.companyBackgroundImg}')`
          : "url('/images/bg-photo.jpg')",
    }),
    [selectedCompany.companyBackgroundImg]
  );

  const companyPhotoSlides = useMemo(
    () =>
      selectedCompany.companyPhotos.map((companyPhoto) => ({
        url: companyPhoto.companyPhotoUrl,
      })),
    [selectedCompany.companyPhotos]
  );

  const activeBanners = useMemo(
    () => selectedCompany.companyBanners.filter((banner) => !banner.isSuspended),
    [selectedCompany.companyBanners]
  );

  const activeVideoAds = useMemo(
    () =>
      selectedCompany.companyVideoAds
        .filter((vid) => !vid.isSuspended)
        .map((companyVideoAd) => ({
          url: companyVideoAd.companyVideoAdUrl,
          videoID: companyVideoAd.id,
        })),
    [selectedCompany.companyVideoAds]
  );

  const hasWebsite = useMemo(
    () => selectedCompany.companyWebsite?.length as any > 0,
    [selectedCompany.companyWebsite]
  );

  // Memoize callbacks with useCallback
  const handlePreviewBanner = useCallback((selectedBannerToPreview: string, bannerName: string) => {
    setIsImagePreviewOpen(true);
    setBannerName(bannerName);
    setImageToPreview({
      imgUrl: selectedBannerToPreview,
      previewType: "Company Banner",
    });
  }, []);

  const handlePreviewPhoto = useCallback((imgUrl: string) => {
    setImageToPreview({
      imgUrl,
      previewType: "Company Photo",
    });
    setIsImagePreviewOpen(true);
  }, []);

  const handleWebsiteClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    window.open(`https://${selectedCompany.companyWebsite}`, "_blank");
  }, [selectedCompany.companyWebsite]);

  const scrollToTop = useCallback(() => {
    topRef?.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <Card {...rest}>
      <ScrollArea className="h-full pr-2 sm:pr-3 md:pr-5" viewportRef={containerRef}>
        {/* Banner Background */}
        <section ref={topRef}>
          <div
            className="w-full h-[80px] sm:h-[100px] md:h-[120px] bg-center bg-cover rounded-md"
            style={backgroundImageStyle}
          />
        </section>

        {/* Scroll to Top Button */}
        <AnimatedButton
          style={{
            opacity: translateY.to((y) => {
              if (
                !(
                  containerRef?.current?.scrollHeight >
                  containerRef?.current?.clientHeight
                )
              )
                return 0;
              return y;
            }),
            transform: translateY.to((y) => {
              if (
                !(
                  containerRef?.current?.scrollHeight >
                  containerRef?.current?.clientHeight
                )
              )
                return `translateY(${y * 5}px)`;
              if (y >= 4) return `translateY(${20}px)`;
              return `translateY(${y * 5}px)`;
            }),
          }}
          variant="outline"
          className="absolute top-0 mx-auto left-0 right-0 w-fit z-[5] opacity-80 rounded-full"
          size="sm"
          onClick={scrollToTop}
        >
          <CircleArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
        </AnimatedButton>

        {/* Company Header */}
        <CardHeader className="p-2 sm:p-3">
          <div className="flex items-start sm:items-center gap-2 sm:gap-3">
            <Avatar
              className="cursor-pointer relative w-10 h-10 sm:w-12 sm:h-12 md:w-[55px] md:h-[55px] flex-shrink-0"
            >
              <AvatarImage
                src={selectedCompany?.companyLogoUrl}
                alt={selectedCompany.companyName}
                className="w-auto h-auto"
                loading="lazy"
              />
              <AvatarFallback className="font-semibold text-sm sm:text-base md:text-xl">
                {companyInitials}
              </AvatarFallback>
            </Avatar>

            <div className="flex gap-1 sm:gap-2 items-start flex-col sticky top-0 z-30 min-w-0">
              <div className="flex flex-col gap-1 w-full">
                <div className="flex items-start sm:items-center gap-x-1 sm:gap-x-2 flex-wrap">
                  <h3 className="text-base sm:text-xl md:text-2xl font-bold text-foreground break-words">
                    {selectedCompany.companyName}
                  </h3>
                 <div className="flex items-center gap-x-1 flex-shrink-0">
                  {selectedCompany.verificationStatus ? (
                    <div className="relative group">
                      <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-primary/10  transition-all duration-300 group-hover:scale-110 group-hover:border-primary/40 group-hover:bg-primary/20 cursor-pointer">
                        <Verified size={16} className="text-primary sm:w-5 sm:h-5 md:w-6 md:h-6 transition-transform duration-300 group-hover:rotate-12" />
                      </div>
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-transparent text-green-800 text-xs font-medium rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap pointer-events-none">
                        Verified 
                      </div>
                    </div>
                  ) : (
                    <div className="relative group">
                      <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full bg-muted border-2 border-muted-foreground/20 transition-all duration-300 group-hover:scale-110 group-hover:border-muted-foreground/40 cursor-pointer">
                        <BadgeX size={16} className="text-muted-foreground sm:w-5 sm:h-5 md:w-6 md:h-6 transition-transform duration-300 group-hover:rotate-12" />
                      </div>
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5  bg-transparent text-green-800  text-xs font-medium rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap pointer-events-none">
                       Not Verified
                      </div>
                    </div>
                  )}
                </div>
                </div>

                {/* Foreign Name Display - Creative Badge Style */}
                {selectedCompany.companyForeignName && (
                  <div className="flex items-center gap-x-1.5 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 px-2 py-1 rounded-md border border-blue-200/50 dark:border-blue-800/50 w-fit">
                    <span className="text-xs sm:text-sm font-medium text-green-700 dark:text-green-300">
                      {selectedCompany.companyForeignName}
                    </span>
                  </div>
                )}

                <MembershipBadge
                  membershipType={selectedCompany.membershipType}
                  className="w-20 sm:w-24"
                />
              </div>
            </div>
          </div>
        </CardHeader>

        {/* Tabs Content */}
        <CardContent className="p-2 sm:p-4 md:p-6">
          <Tabs defaultValue="about">
            <TabsList className="grid w-full grid-cols-3 bg-secondary h-auto">
              <TabsTrigger value="about" className="text-xs sm:text-sm md:text-base py-1.5 sm:py-2">About</TabsTrigger>
              <TabsTrigger value="jobs" className="text-xs sm:text-sm md:text-base py-1.5 sm:py-2">Jobs</TabsTrigger>
              <TabsTrigger value="reviews" className="text-xs sm:text-sm md:text-base py-1.5 sm:py-2">Reviews</TabsTrigger>
            </TabsList>

            {/* About Tab */}
            <TabsContent value="about" className="pr-0">
              <div className="flex flex-col gap-y-3 sm:gap-y-4 px-2 sm:px-4">
                {/* Company Information Section */}
                <section className="flex flex-col gap-y-3 sm:gap-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col md:flex-row w-full justify-between gap-8 sm:gap-4">
                      {/* Left Column */}
                      <div className="flex flex-col gap-y-2 sm:gap-y-3 flex-1 min-w-0">
                        <CompanyInfoItem icon={MapPin}>
                          {selectedCompany.companyAddress}
                        </CompanyInfoItem>

                        {/* Foreign Address - Highlighted with subtle animation */}
                        {selectedCompany.companyForeignAddress && (
                          <div className="flex gap-x-2 items-start sm:items-center group">
                            {/* <MapIcon className="" size={20} /> */}
                            <img src={ForeignMapPin} className="max-w-4 max-h-6 text-bold sm:min-w-6 mt-0.5 sm:mt-0 flex-shrink-0" />
                            <div className="flex flex-col">
                              <p className="font-semibold text-xs sm:text-sm md:text-base break-words">
                                {selectedCompany.companyForeignAddress}
                              </p>
                              {/* <span className="text-[10px] sm:text-xs text-muted-foreground italic">International Location</span> */}
                            </div>
                          </div>
                        )}

                        <CompanyInfoItem icon={Building}>
                          {selectedCompany.industry?.length ? (
                            selectedCompany.industry
                          ) : (
                            <span className="text-muted-foreground">Not provided</span>
                          )}
                        </CompanyInfoItem>

                        <CompanyInfoItem icon={Users}>
                          {selectedCompany?.companySize?.length ? (
                            selectedCompany.companySize
                          ) : (
                            <span className="text-muted-foreground">Not provided</span>
                          )}
                        </CompanyInfoItem>
                      </div>

                      {/* Right Column */}
                      <div className="flex flex-col gap-y-2 sm:gap-y-3 flex-1 min-w-0">
                        {hasWebsite && (
                          <div className="flex gap-x-2 items-start sm:items-center">
                            <Globe className="min-w-5 sm:min-w-6 mt-0.5 sm:mt-0 flex-shrink-0" size={20} />
                            <p
                              className="font-semibold text-xs sm:text-sm md:text-base hover:cursor-pointer hover:underline hover:text-blue-500 break-all"
                              onClick={handleWebsiteClick}
                            >
                              {selectedCompany.companyWebsite}
                            </p>
                          </div>
                        )}

                        <CompanyInfoItem icon={MapIcon}>
                          {selectedCompany?.country?.length ? (
                            selectedCompany.country
                          ) : (
                            <span className="text-muted-foreground">Not provided</span>
                          )}
                        </CompanyInfoItem>

                        <CompanyInfoItem icon={Building2}>
                          {selectedCompany?.companyType?.length ? (
                            selectedCompany.companyType === "Hiring Company" ? (
                              "Employer"
                            ) : (
                              selectedCompany.companyType
                            )
                          ) : (
                            <span className="text-muted-foreground">Not provided</span>
                          )}
                        </CompanyInfoItem>
                      </div>
                    </div>
                  </div>
                </section>

                <Separator className="my-2 sm:my-4" />

                {/* About Us Section */}
                <section className="space-y-2 sm:space-y-3">
                  <SectionHeader title="About Us" />
                  {selectedCompany?.companyDetails?.length ? (
                    <div
                      className="w-full sm:w-[95%] md:w-[90%] space-y-2 sm:space-y-3 text-muted-foreground whitespace-pre-wrap break-words prose prose-sm max-w-none text-xs sm:text-sm md:text-base"
                      dangerouslySetInnerHTML={{ __html: selectedCompany.companyDetails }}
                    />
                  ) : (
                    <EmptyState message="Not provided yet." />
                  )}
                </section>

                <Separator className="my-2 sm:my-4" />

                {/* Company Photos Section */}
                <section className="w-full flex flex-col gap-y-2 sm:gap-y-3">
                  <SectionHeader title="Company Photos" />
                  <div className="flex justify-center">
                    <div className="w-full">
                      {selectedCompany.companyPhotos.length ? (
                        <ProfileCarousel
                          slides={companyPhotoSlides}
                          tagType="img"
                          options={{ slidesToScroll: 3 }}
                          handleChangeImagePreview={handlePreviewPhoto}
                        />
                      ) : (
                        <EmptyState message="No posted photos yet." />
                      )}
                    </div>
                  </div>
                </section>

                <Separator className="my-2 sm:my-4" />

                {/* Banner Advertisement Section */}
                <section className="w-full flex flex-col gap-y-2 sm:gap-y-3">
                  <SectionHeader title="Banner Advertisement" />
                  {activeBanners.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-4 sm:gap-y-8">
                      {activeBanners.map((banner) => (
                        <Banner
                          key={banner.id}
                          imgUrl={banner.bannerImageUrl}
                          onPreview={(imgToPreview) => {
                            handlePreviewBanner(imgToPreview, banner.bannerName);
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <EmptyState message="No posted banners yet." />
                  )}
                </section>

                <Separator className="my-2 sm:my-4" />

                {/* Video Advertisement Section */}
                <section className="flex flex-col gap-y-2 sm:gap-y-3">
                  <SectionHeader title="Video Advertisement" />
                  <div className="flex justify-center">
                    {activeVideoAds.length > 0 ? (
                      <div className="w-full">
                        <ProfileCarousel slides={activeVideoAds} tagType="vid" title={selectedCompany.companyName} />
                      </div>
                    ) : (
                      <EmptyState message="No posted video yet." />
                    )}
                  </div>
                </section>
              </div>

              {/* Image Preview Dialog */}
              <ImagePreviewDialog
                isOpen={isImagePreviewOpen}
                onOpenChange={setIsImagePreviewOpen}
                bannerPath={imageToPreview?.imgUrl as string}
                previewType={imageToPreview?.previewType as any}
                bannerName={bannerName}
              />
            </TabsContent>

            {/* Jobs Tab */}
            <TabsContent value="jobs">
              <Suspense fallback={<TabContentSkeleton />}>
                <PostedJobs selectedCompany={selectedCompany} />
              </Suspense>
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews">
              <Suspense fallback={<TabContentSkeleton />}>
                <CompanyReviews selectedCompany={selectedCompany} />
              </Suspense>
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="flex justify-end" />
      </ScrollArea>
    </Card>
  );
};

export default memo(CompanyDetails, (prevProps, nextProps) => {
  return (
    prevProps.selectedCompany.companyId === nextProps.selectedCompany.companyId &&
    prevProps.selectedCompany.companyBanners.length === nextProps.selectedCompany.companyBanners.length
  );
});
