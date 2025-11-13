import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import { useQuery } from "@tanstack/react-query";
import { CircleCheck, Languages, MapPin, School, User } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import ScoutingNoticeDialog from "./ScoutingNoticeDialog";
import DOMPurify from "dompurify";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  applicantId: string | null;
  onSendScoutEmailRequest: (selectedApplicantId: string) => void;
};

const ScoutedApplicantDetailPreview = ({
  isOpen,
  onOpenChange,
  applicantId,
  onSendScoutEmailRequest,
}: Props) => {
  const [isSendScoutEmailDialogOpen, setIsSendScoutEmailDialogOpen] =
    useState(false);
  const [applicantIdToScout, setApplicantIdToScout] = useState<string>("");

  const [isScoutNoticeDialogOpen, setIsScoutNoticeDialogOpen] = useState(false);
  const {
    data: applicant,
    isLoading,
    error,
  } = useQuery({
    queryFn: () =>
      _scoutApplicantService.getScoutedApplicantById({
        applicantId: applicantId,
      }),
    queryKey: ["scoutedApplicant", applicantId],
    refetchOnWindowFocus: false,
    enabled: applicantId != null,
  });

  const handleSendScoutEmail = (applicantId: string) => {
    setApplicantIdToScout(applicantId);
    onSendScoutEmailRequest(applicantId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[800px]">
        {applicant && (
          <ScrollArea
            viewportRef={null}
            className="h-[calc(100vh-85px)]  bg-background border border-border mt-3 rounded-md shadow-sm "
          >
            <div className="h-[110px] bg-gradient-to-r from-primary to-yellow-100 border border-border rounded relative flex justify-center items-center">
              <div className="text-center">
                <h3 className="font-bold text-2xl text-muted-foreground mb-1">
                  Scout this Applicant?
                </h3>
                <p className="text-base font-medium text-muted-foreground"></p>
              </div>

              <Avatar
                style={{ width: "90px", height: "90px" }}
                className="absolute bottom-[-35px] left-[20px]"
              >
                <AvatarImage
                  src="https://github.com/shadcn.png"
                  alt="@shadcn"
                />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
            </div>

            <div className="mt-10 px-6 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold text-foreground">****</h3>

                <div className="flex flex-col">
                  <div className="flex items-center gap-x-1">
                    <MapPin className="h-4 w-4" />
                    <p className="text-muted-foreground text-base">
                      {applicant.currentAddress}
                    </p>
                  </div>

                  <div className="flex items-center gap-x-1">
                    <User className="h-4 w-4" />
                    <p className="text-muted-foreground text-base">
                      {/* {getAge(new Date(applicantData.birthdate))} |{" "} */}
                      {applicant.nationality}
                      {" | "}
                      {/* {applicant.gender.gender == 1 ? "Male" : "Female"} |{" "} */}
                      {applicant.gender} {" | "} {applicant.country}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                variant="default"
                onClick={() => {
                  setIsSendScoutEmailDialogOpen(true);
                  handleSendScoutEmail(applicantId ? applicantId : "");
                }}
              >
                Scout Applicant
              </Button>
              {/* <SendScoutMessageDialog
                isOpen={isSendScoutEmailDialogOpen}
                onOpenChange={setIsSendScoutEmailDialogOpen}
                applicantId={applicantId ? applicantId : ""}
              /> */}
            </div>

            <Separator className="my-4" />

            <section className="px-5 py-3  flex justify-between items-start">
              <div className="w-[90%] flex flex-col gap-y-2">
                <h3 className="text-xl font-semibold">About </h3>
                <p className="text-muted-foreground">
                  <BasicTextEditor
                    readonly
                    editorVal={
                      applicant?.aboutMe
                        ? DOMPurify.sanitize(applicant.aboutMe)
                        : "No details provided"
                    }
                  />
                </p>
              </div>

              <div></div>
            </section>

            <Separator className="my-4" />

            <section className="px-5 py-3 flex justify-between items-start">
              <div className="w-[80%] flex flex-col gap-y-2">
                <h3 className="text-xl font-semibold">Work Experience</h3>

                {applicant?.applicantExperiences &&
                applicant.applicantExperiences.length > 0 ? (
                  applicant?.applicantExperiences?.map((experience, index) => (
                    <div key={index} className="flex items-stretch gap-3 my-3">
                      <CircleCheck size={20} className="w-8 h-8" />
                      <div>
                        <h3 className="text-lg font-semibold">
                          {experience.position} at ***
                        </h3>
                        <p className="text-muted-foreground">
                          {moment(experience.start).format("MMM YYYY")} -{" "}
                          {moment(experience.end).isValid()
                            ? moment(experience.end).format("MMM YYYY")
                            : "Present"}
                        </p>
                        <p className="my-2 whitespace-pre-wrap break-words">
                          <BasicTextEditor
                            readonly
                            editorVal={
                              experience.description
                                ? DOMPurify.sanitize(experience?.description)
                                : "No details provided"
                            }
                          />
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground ">
                    No experience listed.
                  </p>
                )}
              </div>

              <div></div>
            </section>

            <Separator className="my-4" />

            <section className="px-5 py-3 flex justify-between items-start">
              <div className="w-[80%] flex flex-col gap-y-2">
                <h3 className="text-xl font-semibold">Education</h3>
                {applicant?.applicantEducations &&
                applicant.applicantEducations.length > 0 ? (
                  applicant?.applicantEducations?.map((education, index) => (
                    <div className="flex items-start gap-x-3 my-3">
                      <School size={20} />

                      <div>
                        <h3 className="text-lg font-semibold">
                          {education.university} - {education.level ?? "N/A"}
                        </h3>
                        <h4 className="text-base font-semibold">
                          {education.major}
                        </h4>
                        <p className="text-muted-foreground">
                          {moment(education.dateFrom).format("MMM YYYY")} -{" "}
                          {moment(education.dateUntil).format("MMM YYYY")}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground my-3">
                    No education listed.
                  </p>
                )}
              </div>

              <div></div>
            </section>

            <Separator className="my-4" />

            <section className="px-5 flex justify-between items-start">
              <div className="w-[90%]">
                <h3 className="text-xl font-semibold">Skills</h3>

                <div className="space-x-3 w-full my-3">
                  {applicant?.applicantSkills &&
                  applicant.applicantSkills.length > 0 ? (
                    applicant?.applicantSkills.map((skills, index) => (
                      <Badge variant="secondary" className="">
                        {skills.mainSkillCategoryName?.toLocaleLowerCase() ==
                        "others"
                          ? skills.other
                          : skills.mainSkillCategoryName}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-muted-foreground my-3">
                      No skills listed.
                    </p>
                  )}
                </div>
              </div>

              <div>
                {/* <Button variant="ghost">
                <Edit2 />
              </Button> */}
              </div>
            </section>

            <Separator className="my-4" />

            <section className="px-5 py-3 flex justify-between items-start">
              <div className="w-[80%] flex flex-col gap-y-4">
                <h3 className="text-xl font-semibold">Languages</h3>
                <div className="flex flex-col gap-3 text-secondary-foreground">
                  {applicant?.applicantLanguages &&
                  applicant.applicantLanguages.length > 0 ? (
                    applicant?.applicantLanguages?.map((language, index) => (
                      <div className="flex items-start gap-x-3">
                        <Languages className="text-muted-foreground" />
                        <div key={index} className="flex flex-col">
                          <p className="font-bold">{language.languageName}</p>
                          <p>
                            <span className="">Speaking: </span>{" "}
                            {!language.speakingRating ||
                            language.speakingRating === 0
                              ? "N/A"
                              : language.speakingRating}{" "}
                          </p>
                          <p>
                            <span className="">Listening:</span>{" "}
                            {!language.listeningRating ||
                            language.speakingRating === 0
                              ? "N/A"
                              : language.listeningRating}{" "}
                          </p>
                          <p>
                            <span className="">Writing:</span>{" "}
                            {!language.writingRating ||
                            language.writingRating === 0
                              ? "N/A"
                              : language.listeningRating}
                          </p>
                          <p>
                            <span>Certificate Name:</span>{" "}
                            {language.mainLangCertificateName || "N/A"}
                            {language.mainLangCertificateName &&
                              language.subLangCertificateName &&
                              " | "}
                            {language.subLangCertificateName}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground my-3">
                      No language listed.
                    </p>
                  )}
                </div>
              </div>

              <div>
                {/* <Button variant="ghost">
              <Edit2 />
            </Button> */}
              </div>
            </section>

            <Separator className="my-4" />

            {/* <ApplicantUploads
              applicantUploads={
                applicant != undefined ? applicant.applicantUploads : []
              }
              onDownloadFile={() => setIsScoutNoticeDialogOpen(true)}
            /> */}
          </ScrollArea>
        )}

        <ScoutingNoticeDialog
          isOpen={isScoutNoticeDialogOpen}
          onOpenChange={setIsScoutNoticeDialogOpen}
          onConfirm={() =>
            onSendScoutEmailRequest(applicantId ? applicantId : "")
          }
        />
      </DialogContent>
    </Dialog>
  );
};

export default ScoutedApplicantDetailPreview;
