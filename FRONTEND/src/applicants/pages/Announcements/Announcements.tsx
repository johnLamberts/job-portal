import { Megaphone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllAnnouncement } from "@/services/admin/announcement/announcement-service";
import { formatDate } from "@/helpers/dateFormatter";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import ImagePreviewModal from "./components/ImagePreviewModal";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import SelectUserTypeDialog from "@/applicants/shared/Dialogs/SelectUserTypeDialog";
import newTag from "@/assets/New.png";
import newYorkbg from "@/assets/New-York-bg.png";
import Footer from "../Home/components/Footer";
import { useTranslation } from "@/provider/translation-provider";

type Announcement = {
  id: number;
  title: string;
  description: string;
  date: string;
  category: "Job News" | "Events" | "Platform Updates";
  imageUrl?: string; // Optional image
};

const announcements: Announcement[] = [
  {
    id: 1,
    title: "New Feature: Job Recommendations",
    description:
      "We’ve launched an AI-driven job matching feature to help applicants find the best opportunities faster.",
    date: "March 3, 2025",
    category: "Platform Updates",
    imageUrl: "https://source.unsplash.com/600x400/?technology", // Example image
  },
  {
    id: 2,
    title: "Virtual Career Fair – Join Us!",
    description:
      "Connect with top employers in our upcoming virtual career fair. Register now!",
    date: "March 10, 2025",
    category: "Events",
  },
  {
    id: 3,
    title: "New Companies Hiring This Month",
    description:
      "Discover top companies currently looking for bilingual talent across various industries.",
    date: "March 1, 2025",
    category: "Job News",
    imageUrl: "https://source.unsplash.com/600x400/?business", // Example image
  },
];
type Props = {};

const Announcements = (props: Props) => {
  const { t } = useTranslation();
  
  const [announcementQueryParams, setAnnouncementQueryParams] = useState({
    pageNumber: 1,
    pageSize: 10,
  });

  const isUserLoggedIn = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const queryClient = useQueryClient();
  const {
    data: announcementsFromApi,
    isLoading,
    error,
  } = useQuery({
    queryFn: getAllAnnouncement,
    queryKey: ["AnnouncementData", isUserLoggedIn],
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
  });
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [isSelectUserTypeDialogOpen, setIsSelectUserTypeDialogOpen] =
    useState(false);
  const handleOpenRegisterDialog = () => {
    setIsRegisterDialogOpen(true);
  };
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [imageToView, setImageToView] = useState("");

  const isAnImage = (fileExtension: string) => {
    const imageExtenstions = [".jpg", ".png", ".jpeg"];

    return imageExtenstions.includes(fileExtension);
  };
  console.log(announcementsFromApi, "announcementsFromApi");
  return (
    <div className="mx-auto py-2 px-6 items-center justify-center">
      {/* Hero Section */}
      <div className="max-w-[95%] mx-auto">
        <div className="relative rounded-lg overflow-hidden text-white text-center w-full">
          <div
            className="absolute inset-0 bg-no-repeat bg-center bg-cover opacity-10"
            style={{ backgroundImage: `url(${newYorkbg})` }}
            aria-hidden="true"
          />

          <div
            className="absolute inset-0 bg-white-950 opacity-20"
            aria-hidden="true"
          />
          <div className="relative z-10 p-10">
            {/* <Crown
            className="w-12 h-12 mx-auto mb-4 text-yellow-500 absolute left-[29.5%] right-[70.5%] top-4"
            style={{ transform: "rotate(-25deg)" }}
          /> */}
            <h1 className="text-6xl font-bold text-green-900">
              Exciting News!
            </h1>
            <p className="mt-2 font-serif text-black font-bold">
              Discover the latest job market trends, exciting updates, and can't
              miss events!
            </p>
          </div>
        </div>
      </div>

      {/* Featured Announcements */}
      {/* <div className="mt-10">
        <h2 className="text-2xl font-bold mb-4">Featured Announcements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {announcements.slice(0, 2).map((announcement) => (
            <Card key={announcement.id}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  {announcement.category === "Job News" && (
                    <Newspaper className="w-6 h-6 text-blue-500" />
                  )}
                  {announcement.category === "Events" && (
                    <Calendar className="w-6 h-6 text-green-500" />
                  )}
                  {announcement.category === "Platform Updates" && (
                    <Megaphone className="w-6 h-6 text-orange-500" />
                  )}
                  <h3 className="text-lg font-semibold">
                    {announcement.title}
                  </h3>
                </div>
                <p className="mt-2 text-muted-foreground">
                  {announcement.description}
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  {announcement.date}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div> */}

      {/* All Announcements List */}
      <div className="max-w-6xl mx-auto px-6">
        <div className=" mx-auto">
          {/* <h2 className="text-2xl font-bold mb-4">All Announcements</h2> */}
          <div className="mx-2 justify-items-center items-center ">
            {isLoading && <Spinner show={isLoading} />}

            {/* {announcements.map((announcement) => (
            <Card
              key={announcement.id}
              className="overflow-hidden border-l-4"
              style={{
                borderColor:
                  announcement.category === "Job News"
                    ? "#3b82f6"
                    : announcement.category === "Events"
                    ? "#10b981"
                    : "#f59e0b",
              }}
            >
              {announcement.imageUrl && (
                <img
                  src={announcement.imageUrl}
                  alt={announcement.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  {announcement.category === "Job News" && (
                    <Newspaper className="w-6 h-6 text-blue-500" />
                  )}
                  {announcement.category === "Events" && (
                    <Calendar className="w-6 h-6 text-green-500" />
                  )}
                  {announcement.category === "Platform Updates" && (
                    <Megaphone className="w-6 h-6 text-orange-500" />
                  )}
                  <h3 className="text-lg font-semibold">
                    {announcement.title}
                  </h3>
                </div>
                <p className="mt-2 text-muted-foreground">
                  {announcement.description}
                </p>
                <p className="mt-2 text-sm text-gray-500">
                  {announcement.date}
                </p>
              </CardContent>
            </Card>
          ))} */}

            {announcementsFromApi && announcementsFromApi.totalItems > 0 ? (
              announcementsFromApi.items.map((announcement) => (
                <Card
                  key={announcement.id}
                  // className="relative border-l-4 border-primary w-[47%] inline-block ml-5 mt-5"
                  className="relative border-l-4 border-primary w-[90%] ml-5 mt-5"
                >
                  {/* New badge - floated absolutely */}
                  {new Date() <=
                    new Date(
                      new Date(announcement.postDate).getTime() +
                        5 * 24 * 60 * 60 * 1000
                    ) && (
                    <img
                      src={newTag}
                      alt="New"
                      className="absolute -left-5 -top-5 w-[70px] h-[60px] z-10"
                    />
                  )}

                  <CardContent className="p-6">
                    <div className="flex flex-col gap-y-3">
                      <div className="flex items-center w-full">
                        {/* Icon and title aligned properly */}
                        <div className="flex items-center gap-4">
                          <Megaphone className="w-6 h-6 text-primary" />
                          <h3 className="text-lg font-semibold">
                            {announcement.title}
                          </h3>
                        </div>
                      </div>

                      {/* Attachment preview */}
                      {announcement.attachmentPath != null && (
                        <div className="flex justify-center items-center">
                          {isAnImage(announcement.attachmentFileExtension) ? (
                            <img
                              onClick={() => {
                                setImageToView(announcement.attachmentPath);
                                setIsPreviewModalOpen(true);
                              }}
                              src={announcement.attachmentPath}
                              alt={announcement.title}
                              className="w-[400px] h-48 object-cover border border-border rounded hover:cursor-pointer"
                            />
                          ) : (
                            <Button>
                              Download {announcement.attachmentFileName}
                            </Button>
                          )}
                        </div>
                      )}

                      {/* Content and date */}
                      <p className="mt-2 text-muted-foreground">
                        {announcement.content}
                      </p>
                      <p className="mt-2 text-sm text-gray-500">
                        {formatDate(new Date(announcement.postDate))}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-8 mt">
                <div className="text-5xl text-green-500 animate-bounce">📢</div>
                <p className="text-gray-600 mt-4 font-semibold">
                  No announcements right now
                </p>
                <p className="text-gray-400 text-sm">
                  Check back soon for updates!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Call-to-Action Section */}
      <div className=" max-w-[95%] mx-auto mt-5 bg-gradient-to-l from-green-600 to-green-900 p-5 rounded-lg text-center ">
        <h1 className="text-4xl text-yellow-500 font-extrabold font-serif border-yellow-600 border-spacing-10">
          Be the first to know!
        </h1>
        <h2
          className={`text-2xl font-bold mb-5 text-white text-wrap tracking-[1.5px] ${
            isUserLoggedIn == null ? "mb-5" : "mb-0"
          }`}
        >
          {t("excitingNews.stayUpdated")}
        </h2>
        {isUserLoggedIn == null && (
          <Button
            className=" bg-blue-50 bottom-5 left-[42%] right-[42%] h-[40px] z-10 text-xl hover:bg-yellow-500 font-bold tracking-[1.5px]"
            onClick={() => {
              setIsSelectUserTypeDialogOpen(true);
            }}
            variant={"outline"}
          >
            REGISTER NOW!
          </Button>
        )}
      </div>
      <SelectUserTypeDialog
        isOpen={isSelectUserTypeDialogOpen}
        onOpenChange={setIsSelectUserTypeDialogOpen}
        action={"register"}
        onRegisterAsApplicant={handleOpenRegisterDialog}
      />

      <ImagePreviewModal
        isOpen={isPreviewModalOpen}
        onOpenChange={setIsPreviewModalOpen}
        imageUrl={imageToView}
      />

      <Footer />
    </div>
  );
};

export default Announcements;
