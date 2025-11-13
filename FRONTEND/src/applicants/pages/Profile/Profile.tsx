import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Award,
  Camera,
  CircleCheck,
  Download,
  Edit2,
  IdCard,
  Loader2,
  MailIcon,
  MapPin,
  PenBoxIcon,
  Phone,
  School,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import defaultMaleProfile from "@/assets/default-profile-male.jpg";
import defaultFemaleProfile from "@/assets/default-profile-female.jpg";
import UpdateProfileDialog from "./components/UpdateProfileDialog/UpdateProfileDialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteApplicantFileById,
  generatePdfResume,
  getProfile,
  uploadLogo,
} from "@/services/applicant/applicantProfileService";
import { formatDateMonthYear } from "@/helpers/dateFormatter";
import { applicantApi } from "@/services/axiosInstance";
import { Spinner } from "@/components/ui/spinner";
import ApplicantUploads from "./components/ApplicantUploads";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast as toast2 } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { updateAvatar } from "@/redux/slices/authSlice";
import { showApplicantInfoDialog } from "@/redux/slices/applicantInfoDialogSlice";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import { handleGeneratePdfResume } from "@/services/applicant/GenerateResumeService";
import UploadPhotoApplicantDialog from "@/components/UploadPhotoDialog/UploadPhotoApplicantDialog";
import { ApplicantSkillsResponseDto } from "@/models/applicantModels/applicantProfile";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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
type Props = {};

const Profile = (props: Props) => {
  const [activeNavItem, setActiveNavItem] = useState("/");

  const {
    data: applicantData,
    isLoading,
    error,
  } = useQuery({
    queryFn: getProfile,
    queryKey: ["applicantProfile"],
    staleTime: 1000 * 60 * 5, // Data is considered fresh for 5 minutes
  });

  const dispatch = useDispatch();

  const [isUpdateProfileDialogOpen, setIsUpdateProfileDialogOpen] =
    useState(false);

  const [isPhotoUploadDialogOpen, setIsPhotoUploadDialogOpen] = useState(false);
  const [currentUploadedImage, setCurrentUploadedImage] = useState("");
  const [photoUploadingPurpose, setPhotoUploadingPurpose] = useState<
    "Logo" | "Background Picture"
  >("Logo");

  const handleOpenUploadPhotoModal = async () => {
    setIsPhotoUploadDialogOpen(true);
    if (applicantData?.avatarFilePath) {
      setCurrentUploadedImage(applicantData?.avatarFilePath);
    }
  };

  // For generating resume
  const generateResumeMutation = useMutation({
    mutationKey: ["applicant-generate-resume"],
    mutationFn: generatePdfResume,
    onSuccess: () => {},
    onError: () => {},
  });

  // For uploading logo
  const uploadLogoMutation = useMutation({
    mutationFn: uploadLogo,
    onSuccess: (response) => {
      toast2({ title: "Upload Successfully" });
      queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      queryClient.refetchQueries({
        queryKey: ["applicantProfile"],
      });
      if (response.avatarFileUrl) {
        dispatch(updateAvatar({ avatarIcon: response.avatarFileUrl }));
      } else {
        if (applicantData?.gender === 1) {
          dispatch(updateAvatar({ avatarIcon: defaultMaleProfile }));
        } else {
          dispatch(updateAvatar({ avatarIcon: defaultFemaleProfile }));
        }
      }

      setIsPhotoUploadDialogOpen(false);
    },
  });

  const handleUploadLogoFile = (fileToUpload: FormData) => {
    if (photoUploadingPurpose === "Logo") {
      uploadLogoMutation.mutate(fileToUpload);
    }
  };

  // Handle the opening of the applicant information registration dialog
  const handleOpenApplicantInformationDialog = () => {
    dispatch(showApplicantInfoDialog());
  };

  const [educSection, setEducSection] = useState<
    "education" | "licenses" | "certificates"
  >();

  const [sectionToUpdate, setSectionToUpdate] = useState<
    | "personal"
    | "my-strong-point"
    | "workExp"
    | "educ"
    | "skills"
    | "languages"
    | "uploads"
    | undefined
  >();

  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/profile") {
      setActiveNavItem("/profile");
    } else if (location.pathname.startsWith("/dashboard")) {
      setActiveNavItem("/dashboard");
    } else if (location.pathname.startsWith("/resume")) {
      setActiveNavItem("/resume");
    }
  }, [applicantData, location.pathname]);

  const skillColors = useMemo(() => {
    return applicantData?.applicantSkills.reduce(
      (acc: Record<string, string>, skill: ApplicantSkillsResponseDto) => {
        acc[skill.id] =
          tailwindColors[Math.floor(Math.random() * tailwindColors.length)];
        return acc;
      },
      {}
    );
  }, [applicantData?.applicantSkills]);

  const handleDownloadFile = async (id: number) => {
    try {
      const url = `api/applicant-profile/uploaded-files/download/${id}`;

      const response = await applicantApi.get(url, {
        responseType: "blob",
      });
      const contentDisposition = response.headers["content-disposition"];
      let fileName = "downloaded_file";
      if (contentDisposition) {
        const utf8FilenameMatch = contentDisposition.match(
          /filename\*=UTF-8''(.+)/
        );
        if (utf8FilenameMatch?.[1]) {
          fileName = decodeURIComponent(utf8FilenameMatch[1]);
        } else {
          const filenameMatch = contentDisposition.match(/filename="(.+)"/);
          if (filenameMatch?.[1]) {
            fileName = filenameMatch[1];
          }
        }
      }
      // Create a blob URL for the file
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));

      // Create an anchor element and trigger download
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();

      // Clean up the blob URL
      window.URL.revokeObjectURL(blobUrl);
      document.body.removeChild(anchor);
    } catch (error) {
      console.error("Error downloading file:", error);
      alert("Failed to download file. Please try again.");
    }
  };

  const handleDeleteFile = async (id: number) => {
    deleteMutation.mutate(id);
  };
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteApplicantFileById(id),
    onSuccess: () => {
      console.log("Delete file success");
      queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
    },
    onError: (error) => {
      console.error("Error deleting file", error);
    },
  });

  if (isLoading)
    return (
      <div className="h-[calc(100vh-129px)] flex flex-col justify-center items-center bg-background border border-border mt-1 rounded-md shadow-sm">
        <div>Loading</div>
        <Spinner size={"large"} />
      </div>
    );

  if (error?.name == "AxiosError") {
    console.log("error: ", error);
    return <p>Couldn't get profile. Error: {error.message}</p>;
  }

  if (applicantData) {
    return (
      <ScrollArea
        className="h-[calc(100vh-129px)] bg-background md:border border-border mt-1 rounded-md shadow-sm "
        viewportRef={null}
      >
        <div className="px-6 pt-3 flex flex-col md:flex-row md:justify-between md:items-start relative">
          <div className="flex flex-col justify-center md:justify-start md:flex-row items-center gap-4">
            <div>
              {/* Profile Picture */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Avatar
                      style={{ width: "128px", height: "128px" }}
                      className="cursor-pointer relative"
                      onClick={handleOpenUploadPhotoModal}
                    >
                      <AvatarImage
                        src={applicantData.avatarFilePath}
                        alt="@shadcn"
                        className="w-auto h-auto"
                      />
                      <AvatarFallback className="font-semibold">
                        <img
                          src={
                            applicantData?.gender === 1
                              ? defaultMaleProfile
                              : defaultFemaleProfile
                          }
                        />
                      </AvatarFallback>
                      {!applicantData?.avatarFilePath && (
                        <Camera className="text-primary w-4 absolute bottom-0 right-0" />
                      )}
                    </Avatar>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Change Profile Picture</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex flex-col">
              <div className="text-2xl font-bold">
                {`${applicantData.firstName} ${
                  applicantData.middleName ?? ""
                } ${applicantData.lastName}`}
              </div>
              <div>
                <span className="flex gap-1">
                  <MapPin />
                  {applicantData.currentAddress}
                </span>
                {applicantData.foreignCurrentAddress && (
                  <span className="flex gap-1">
                    <MapPin />
                    {applicantData.foreignCurrentAddress}
                  </span>
                )}
                <div className="flex flex-col md:flex-row md:gap-4">
                  <span className="flex flex-col">
                    {applicantData.applicantPhoneNumbers.map((phone, key) => (
                      <span className="flex gap-1 items-center" key={key}>
                        <Phone />
                        {`(${phone.countryCode}) ${phone.phoneNumber}`}
                      </span>
                    ))}
                  </span>
                  <span className="flex gap-1">
                    <MailIcon />
                    {applicantData.email}
                  </span>
                </div>
              </div>
              <div className="flex flex-col md:flex-row md:gap-4">
                <div className="flex flex-col">
                  <span className="grid grid-cols-2 md:flex">
                    <p className="min-w-24 font-semibold">Nationality:</p>
                    <p>{applicantData.nationality}</p>
                  </span>
                  <span className="grid grid-cols-2 md:flex">
                    <p className="min-w-24 font-semibold">Age: </p>
                    <p>
                      {new Date(Date.now()).getFullYear() -
                        new Date(applicantData.birthdate).getFullYear()}{" "}
                      years old
                    </p>
                  </span>
                  <span className="grid grid-cols-2 md:flex">
                    <p className="min-w-24 font-semibold">Gender:</p>
                    <p>{applicantData.gender === 1 ? "Male" : "Female"}</p>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="grid grid-cols-2 md:flex">
                    <p className="min-w-32 font-semibold">Country:</p>
                    <p>{applicantData.country}</p>
                  </span>
                  <span className="grid grid-cols-2 md:flex">
                    <p className="min-w-32 font-semibold">Date of Birth: </p>
                    <p>
                      {new Date(applicantData.birthdate).toLocaleDateString(
                        "en-US",
                        {
                          month: "2-digit",
                          day: "2-digit",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </span>
                  <span className="grid grid-cols-2 md:flex">
                    <p className="min-w-32 font-semibold">Marital Status: </p>
                    <p>
                      {applicantData.maritalStatus === 1 ? "Single" : "Married"}
                    </p>
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="grid grid-cols-2 md:flex">
                    <p className="font-semibold">Foreign Name:</p>
                    {applicantData.foreignName ?? "None"}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end md:h-44 justify-between">
            <Button
              className="absolute top-0 right-0 md:static"
              variant="ghost"
              onClick={() => {
                setIsUpdateProfileDialogOpen(true);
                setSectionToUpdate("personal");
              }}
            >
              <Edit2 />
            </Button>
            <Button
              className="w-full mt-2 md:w-fit md:mt-0"
              variant="outline"
              disabled={generateResumeMutation.isPending}
              onClick={() => {
                toast.promise(
                  generateResumeMutation.mutateAsync(handleGeneratePdfResume(applicantData)),
                  { loading: "Generating resume..." }
                );
              }}
            >
              <div className="flex items-center justify-center">
                {generateResumeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating resume...
                  </>
                ) : (
                  <>
                    Generate Resume <Download className="ml-2 h-4 w-4" />
                  </>
                )}
              </div>
            </Button>
          </div>
        </div>

        <Separator className=" my-4" />

        {applicantData.applicantWorkPreference == null ? (
          <section className="px-5">
            <div className="flex justify-center items-center">
              <Button onClick={handleOpenApplicantInformationDialog}>
                <PenBoxIcon /> Complete Profile Registration
              </Button>
            </div>
          </section>
        ) : (
          <div>
            <section className="px-5 ">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">Languages</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("languages");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.applicantLanguages?.length ? (
                <div className="w-[90%]">
                  {applicantData.applicantLanguages &&
                    applicantData.applicantLanguages.map((language, index) => {
                      return (
                        <div
                          className="flex items-start gap-3 my-3"
                          key={index}
                        >
                          <p className="text-base font-medium text-muted-foreground">
                            {index + 1}.
                          </p>
                          {/* <Languages size={18} /> */}
                          <div className="flex flex-col">
                            <h3 className="text-base font-semibold">
                              {language.languageName}
                            </h3>
                            <p className="text-muted-foreground font-semibold text-sm">
                              Self Rating: Speaking:{" "}
                              {language.speakingRating
                                ? `${language.speakingRating}/10`
                                : "N/A"}{" "}
                              | Listening:{" "}
                              {language.listeningRating
                                ? `${language.listeningRating}/10`
                                : "N/A"}{" "}
                              | Writing:{" "}
                              {language.writingRating
                                ? `${language.writingRating}/10`
                                : "N/A"}
                            </p>
                            <p className="text-muted-foreground font-semibold text-sm">
                              {language.mainLangCertificateId ? (
                                <>
                                  Language Certificate:{" "}
                                  {language.mainLangCertificateName}{" "}
                                  {language.subLangCertificateName ? (
                                    <span>
                                      - {language.subLangCertificateName}
                                    </span>
                                  ) : null}
                                </>
                              ) : (
                                <>Language Certificate: Not Applicable</>
                              )}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[150px]">
                  Add your languages here ...
                </p>
              )}
            </section>
            <Separator className="my-4" />
            <section className="px-5  ">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">My Strong Point</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("my-strong-point");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.myStrongPoint ? (
                <div className="w-[90%] pr-2 whitespace-pre-wrap break-words text-justify">
                  <BasicTextEditor
                    readonly
                    className="h-fit"
                    editorVal={applicantData.myStrongPoint}
                  />
                  {/* <p className="text-muted-foreground text-justify  text-sm"> */}
                  {/*   {applicantData.myStrongPoint} */}
                  {/* </p> */}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[140px]">
                  Describe yourself here...
                </p>
              )}
            </section>

            <Separator className="my-4" />

            <section className="px-5 ">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">Work Experience</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("workExp");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.applicantExperiences?.length > 0 ? (
                <div className="w-[90%]">
                  {applicantData.applicantExperiences.map(
                    (experience, index) => {
                      return (
                        <div
                          key={index}
                          className="flex items-stretch gap-3 my-3 text-sm sm:text-base"
                        >
                          <CircleCheck size={20} className="min-w-6 h-8" />
                          <div className="flex flex-col">
                            <div className="flex gap-4">
                              <span className="min-w-36 ">Position:</span>
                              <span className="font-bold">
                                {experience.position}
                              </span>
                            </div>
                            <div className="flex gap-4">
                              <span className="min-w-36 ">Company:</span>
                              <span className="font-bold">
                                {experience.companyName}
                              </span>
                            </div>
                            <div className="flex gap-4">
                              <span className="min-w-36 ">Industry:</span>
                              <span className="font-bold">
                                {experience.industry}
                              </span>
                            </div>
                            <div className="flex gap-4">
                              <span className="min-w-36 ">Location:</span>
                              <span className="font-bold">
                                {experience.location}
                              </span>
                            </div>
                            <div className="flex gap-4">
                              <span className="min-w-36 ">
                                Employment Date:
                              </span>
                              <span className="font-bold">
                                {formatDateMonthYear(
                                  experience.start.toString()
                                )}
                                {" - "}
                                {experience.isStillInRole
                                  ? "Present"
                                  : formatDateMonthYear(
                                      experience.end!.toString()
                                    )}
                              </span>
                            </div>
                            <BasicTextEditor
                              readonly={true}
                              className="h-fit text-justify"
                              editorVal={experience.description}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[150px]">
                  Showcase your experiences here 😉
                </p>
              )}
            </section>

            <Separator className="my-4" />

            <section className="px-5 ">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">Education</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("educ");
                      setEducSection("education");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.applicantEducations?.length ? (
                <div className="w-[90%]">
                  {applicantData.applicantEducations &&
                    applicantData.applicantEducations.map(
                      (education, index) => {
                        return (
                          <div
                            key={index}
                            className="flex items-start gap-3 my-3"
                          >
                            <div>
                              <School size={20} />
                            </div>

                            <div>
                              <div className="text-base text-muted-foreground font-bold flex flex-col">
                                <span className="text-lg">
                                  {education.level}
                                </span>
                                <span>{education.university}</span>
                              </div>
                              <h3 className="text-base text-muted-foreground">
                                {education.course && (
                                  <div className="flex flex-col">
                                    <span>{education.course}</span>
                                    <span>Major: {education.major}</span>
                                  </div>
                                )}{" "}
                              </h3>
                              {education.dateFrom && (
                                <p className="text-base text-muted-foreground">
                                  {education.dateFrom &&
                                    formatDateMonthYear(
                                      education.dateFrom
                                    )}{" "}
                                  -{" "}
                                  {education.dateUntil
                                    ? formatDateMonthYear(education.dateUntil)
                                    : "N/A"}
                                </p>
                              )}

                              <p className="text-base text-muted-foreground">
                                {education.status === "complete"
                                  ? "Completed"
                                  : "Incomplete"}
                              </p>
                            </div>
                          </div>
                        );
                      }
                    )}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[150px]">
                  Showcase your education here ...
                </p>
              )}
            </section>

            <Separator className="my-4" />

            <section className="px-5 ">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">Skills</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("skills");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.applicantSkills?.length ? (
                <div className="w-[95%] flex items-center flex-wrap gap-3">
                  {applicantData.applicantSkills &&
                    applicantData.applicantSkills.map((skill, index) => {
                      const skillName =
                        skill.mainSkillCategoryId === 0
                          ? skill.other
                          : skill.mainSkillCategoryName;
                      return (
                        <Badge
                          key={index}
                          variant="outline"
                          className={cn(skillColors?.[skill.id])}
                        >
                          {skillName}
                        </Badge>
                      );
                    })}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[150px]">
                  Add your skills here ...
                </p>
              )}
            </section>

            <Separator className="my-4" />

            <section className="px-5 ">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">Licenses</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("educ");
                      setEducSection("licenses");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.applicantLicenses?.length ? (
                <div className="w-[95%] flex flex-col gap-4 mt-4">
                  {applicantData.applicantLicenses &&
                    applicantData.applicantLicenses.map((license, index) => {
                      return (
                        <div key={index} className="flex gap-2">
                          <IdCard />
                          <div>
                            {license.otherLicense
                              ? license.otherLicense
                              : license.licenseName}
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[150px]">
                  Add your Licenses here ...
                </p>
              )}
            </section>
            <Separator className="my-4" />

            <section className="px-5 ">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">Certificates</h3>
                <div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setIsUpdateProfileDialogOpen(true);
                      setSectionToUpdate("educ");
                      setEducSection("certificates");
                    }}
                  >
                    <Edit2 />
                  </Button>
                </div>
              </div>

              {applicantData.applicantCertificates?.length ? (
                <div className="w-[95%] flex flex-col gap-4 mt-4">
                  {applicantData.applicantCertificates &&
                    applicantData.applicantCertificates.map((cert, index) => {
                      return (
                        <div key={index} className="flex gap-2">
                          <Award />
                          <div>
                            {cert.otherCertificateName
                              ? cert.otherCertificateName
                              : cert.certificateName}
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="my-3 flex justify-center muted-foreground min-h-[150px]">
                  Add your Certificates here ...
                </p>
              )}
            </section>

            <Separator className="my-4" />
            <ApplicantUploads
              applicantUploads={
                applicantData.applicantUploads
                  ? applicantData.applicantUploads
                  : []
              }
              onDownloadFile={handleDownloadFile}
              onAddFile={() => {}}
            />
          </div>
        )}

        <UploadPhotoApplicantDialog
          currentImage={applicantData.avatarFilePath ?? ""}
          purpose={photoUploadingPurpose}
          onUpload={handleUploadLogoFile}
          isOpen={isPhotoUploadDialogOpen}
          onOpenChange={setIsPhotoUploadDialogOpen}
          isUploading={uploadLogoMutation.isPending}
          gender={applicantData.gender}
        />

        <UpdateProfileDialog
          sectionToUpdate={sectionToUpdate}
          isOpen={isUpdateProfileDialogOpen}
          onOpenChange={setIsUpdateProfileDialogOpen}
          educUpdateSection={
            sectionToUpdate === "educ" ? educSection : undefined
          }
        />
      </ScrollArea>
    );
  }
};

export default Profile;
