import { Button } from "@/components/ui/button";
import { ComponentProps, useState, useCallback, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Award,
  BadgeCheck,
  File,
  IdCard,
  MailIcon,
  MapPin,
  Phone,
  School,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import BasicTextEditor from "../BasicTextEditor/BasicTextEditor";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getProfile } from "@/services/applicant/applicantProfileService";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import {
  ApplicantPhoneNumberResponseDto,
  ApplicantProfileResponseDto,
} from "@/models/applicantModels/applicantProfile";
import { getApplicantById } from "@/services/admin/applicant/applicant-service";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { Spinner } from "@/components/ui/spinner";
import { formatDateMonthYear } from "@/helpers/dateFormatter";

type PreviewProfileDialogApplicant = {
  onPrevPage?: () => void; // This prop is used during registration for clicking "Prev" btn
};

const PreviewProfileDialogApplicant = ({
  onPrevPage,
}: PreviewProfileDialogApplicant) => {
  const { data: applicantData, isSuccess } = useQuery({
    queryFn: getProfile,
    queryKey: ["applicantProfilePreview"],
    staleTime: 1000 * 60 * 20,
  });

  return (
    <>
      {isSuccess && (
        <PreviewProfileBody
          applicantData={applicantData}
          onPrevPage={onPrevPage}
        />
      )}
    </>
  );
};

type PreviewProfileDialogAdmin = {
  applicantId: string;
};

const PreviewProfileDialogAdmin = ({
  applicantId,
}: PreviewProfileDialogAdmin) => {
  //Original
  // const { data: applicantData, isSuccess } = useQuery({
  //   queryFn: async () => await getApplicantById(applicantId),
  //   queryKey: ["applicantProfilePreviewAdmin"],
  // });

  // return (
  //   <>{isSuccess && <PreviewProfileBody applicantData={applicantData} />}</>
  // );

  //Updated
  const {
    data: applicantData,
    isLoading,
    isError,
    isSuccess,
    error,
  } = useQuery({
    queryFn: async () => await getApplicantById(applicantId),
    queryKey: ["applicantProfilePreviewAdmin", applicantId],
    enabled: !!applicantId, // only run when ID is valid
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="large" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-red-500 text-center py-8">
        No applicant details found. The applicant may not have completed their
        profile registration yet.
      </div>
    );
  }

  if (isSuccess && applicantData) {
    return <PreviewProfileBody applicantData={applicantData} />;
  }

  return null;
};

type PreviewProfileBodyProps = {
  applicantData: ApplicantProfileResponseDto | IApplicantProfile;
  onPrevPage?: () => void; // This prop is used during registration for clicking "Prev" btn
};

const PreviewProfileBody = ({
  onPrevPage,
  applicantData,
}: PreviewProfileBodyProps) => {
  return (
    <Card className="pt-4 flex flex-col gap-4">
      <ScrollArea
        className="h-[calc(100vh-340px)] mt-4 pr-6 pb-6"
        viewportRef={null}
      >
        <>
          <ApplicantBasicInformation
            data={{
              fullName: `${applicantData.firstName} ${
                applicantData.middleName ?? ""
              } ${applicantData.lastName}`,
              address: applicantData.currentAddress,
              foreignAddress: applicantData.foreignCurrentAddress,
              age:
                new Date(Date.now()).getFullYear() -
                new Date(applicantData.birthdate).getFullYear(),
              email: applicantData.email,
              foreignName: applicantData.foreignName ?? "None",
              maritalStatus:
                applicantData.maritalStatus === 1 ? "Single" : "Married",
              birthDate: new Date(applicantData.birthdate).toLocaleDateString(),
              gender: applicantData.gender === 1 ? "Male" : "Female",
              nationality: applicantData.nationality,
              country: applicantData.country,
              avatarPath: applicantData.avatarFilePath ?? "",
              phoneNumbers: applicantData.applicantPhoneNumbers!,
            }}
          />
          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantLanguages && (
            <ApplicantLanguages
              data={applicantData.applicantLanguages.map((lang) => {
                return {
                  languageName: lang.languageName,
                  listeningRating: lang.listeningRating ?? 0,
                  writingRating: lang.writingRating ?? 0,
                  speakingRating: lang.speakingRating ?? 0,
                  certificate: lang.mainLangCertificateName,
                  subLangCertificateName: lang.subLangCertificateName ?? "",
                };
              })}
            />
          )}

          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.myStrongPoint || applicantData.myStrongPoint !== "" ? (
            <ApplicantStrongPoint
              data={{
                strongPoint: applicantData.myStrongPoint!,
              }}
            />
          ) : (
            <div className="text-center italic">My Strong Point To Follow</div>
          )}

          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantExperiences &&
          applicantData.applicantExperiences.length > 0 ? (
            <ApplicantWorkExperience
              data={applicantData.applicantExperiences.map((exp) => {
                return {
                  positionName: exp.position,
                  industry: exp.industry,
                  address: exp.location,
                  companyName: exp.companyName,
                  employmentDate: `${formatDateMonthYear(
                    new Date(exp.start).toLocaleDateString(),
                  )} - ${
                    exp.isStillInRole
                      ? "Present"
                      : formatDateMonthYear(
                          new Date(exp.end!).toLocaleDateString(),
                        )
                  }`,
                  workDescription: exp.description,
                };
              })}
            />
          ) : (
            <div className="text-center italic">Work Experience To Follow</div>
          )}
          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantEducations &&
          applicantData.applicantEducations.length > 0 ? (
            <ApplicantEducation
              data={applicantData.applicantEducations.map((ed) => {
                return {
                  institute: ed.university ?? "",
                  educationLevel: ed.level ?? "",
                  course: ed.course ?? "",
                  major: ed.major ?? "",
                  yearFrom: ed.dateFrom
                    ? new Date(ed.dateFrom).toLocaleDateString()
                    : "",
                  yearTo: ed.dateUntil
                    ? new Date(ed.dateUntil).toLocaleDateString()
                    : "",
                  educationStatus: ed.status ?? "",
                };
              })}
            />
          ) : (
            <div className="text-center italic">Education To Follow</div>
          )}
          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantLicenses &&
          applicantData.applicantLicenses.length > 0 ? (
            <ApplicantLicenses
              data={applicantData.applicantLicenses.map((li) => {
                return {
                  licenseName: li.otherLicense
                    ? li.otherLicense
                    : li.licenseName!,
                };
              })}
            />
          ) : (
            <div className="text-center italic">Licenses To Follow</div>
          )}
          {/* 20250902 */}
          {/* <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantCertificates &&
          applicantData.applicantCertificates.length > 0 ? (
            <ApplicantCertificates
              data={applicantData.applicantCertificates.map((cert) => {
                return { certName: cert.otherCertificateName! };
              })}
            />
          ) : (
            <div className="text-center italic">Licenses To Follow</div>
          )} */}
          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantSkills &&
          applicantData.applicantSkills.length > 0 ? (
            <ApplicantSkills
              data={applicantData.applicantSkills.map((skill) =>
                skill.mainSkillCategoryName! === "Others"
                  ? skill.other
                  : skill.mainSkillCategoryName,
              )}
            />
          ) : (
            <div className="text-center italic">Skills To Follow</div>
          )}
          <Separator orientation="horizontal" className="ml-2 h-1" />
          {applicantData.applicantUploads &&
          applicantData.applicantUploads.length > 0 ? (
            <ApplicantUploads
              data={applicantData.applicantUploads.map((upload) => {
                return {
                  fileTypeId: upload.fileTypeId,
                  fileName: upload.fileName,
                  filePath: upload.filePath,
                };
              })}
            />
          ) : (
            <div className="text-center italic">Uploads To Follow</div>
          )}
        </>
      </ScrollArea>
      <div className="flex justify-between items-center gap-2 mt-8 p-4">
        {onPrevPage && (
          <>
            <Button variant="outline" onClick={() => onPrevPage()}>
              Previous
            </Button>
            <Button type="submit">Complete</Button>
          </>
        )}
      </div>
    </Card>
  );
};

type ApplicantBasicInformationProps = ComponentProps<"div"> & {
  data: {
    fullName: string;
    address: string;
    foreignAddress?: string;
    age: number;
    gender: "Male" | "Female";
    email: string;
    foreignName: string;
    birthDate: string;
    maritalStatus: string;
    nationality: string;
    country: string;
    avatarPath: string;
    phoneNumbers: Array<ApplicantPhoneNumberResponseDto>;
  };
};

// Component for Displaying Applicant Photo and Basic Information
const ApplicantBasicInformation = ({
  data,
  ...rest
}: ApplicantBasicInformationProps) => {
  console.log(data.avatarPath);
  return (
    <div className="pl-2 flex text-sm mt-4" {...rest}>
      <div className="w-32 h-32">
        <div className="w-full h-full rounded-full flex justify-center items-center">
          <img className="rounded-full w-32 h-32" src={data.avatarPath} />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="text-2xl font-bold">{data.fullName}</div>
        <div>
          <span className="flex gap-1">
            <MapPin />
            {data.address ? data.address : data.foreignAddress}
          </span>
          {/*Commented : 09/16/2025 */}
          {/* {data.foreignAddress && (
            <span className="flex gap-1">
              <MapPin />
              {data.foreignAddress}
            </span>
          )} */}
          <div className="flex gap-4">
            <span className="flex flex-col">
              {data.phoneNumbers.map((phone) => (
                <span className="flex gap-1 items-center">
                  <Phone />
                  {`(${phone.countryCode}) ${phone.phoneNumber}`}
                </span>
              ))}
            </span>
            <span className="flex gap-1">
              <MailIcon />
              {data.email}
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex flex-col">
            <span className="flex">
              <p className="min-w-24 font-semibold">Nationality:</p>
              <p>{data.nationality}</p>
            </span>
            <span className="flex">
              <p className="min-w-24 font-semibold">Age: </p>
              <p>{data.age} years old</p>
            </span>
            <span className="flex">
              <p className="min-w-24 font-semibold">Gender:</p>
              <p>{data.gender}</p>
            </span>
          </div>
          <div className="flex flex-col">
            <span className="flex">
              <p className="min-w-32 font-semibold">Country:</p>
              <p>{data.country}</p>
            </span>
            <span className="flex">
              <p className="min-w-32 font-semibold">Date of Birth: </p>
              <p>{data.birthDate}</p>
            </span>
            <span className="flex">
              <p className="min-w-32 font-semibold">Marital Status: </p>
              <p>{data.maritalStatus}</p>
            </span>
          </div>
          <div className="flex flex-col">
            <span className="flex">
              <p className="font-semibold">Foreign Name:</p>
              {data.foreignName ?? "None"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

type ApplicantLanguagesProps = ComponentProps<"div"> & {
  data: Array<{
    languageName: string;
    speakingRating: number;
    listeningRating: number;
    writingRating: number;
    certificate?: string;
    subLangCertificateName?: string;
  }>;
};
// Component to display Applicant's Languages and ratings
const ApplicantLanguages = ({ data, ...rest }: ApplicantLanguagesProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Languages</div>
      <div className="ms-8 space-y-2 mt-2">
        {data.map((lang, index) => (
          <div key={index} className="flex flex-col">
            <span className="font-bold">
              {index + 1}. {lang.languageName}
            </span>
            <div className="ms-4">
              <span>
                Speaking:{" "}
                {lang.speakingRating ? `${lang.speakingRating}/10` : "N/A"} |
              </span>
              <span>
                Reading:{" "}
                {lang.listeningRating ? `${lang.listeningRating}/10` : "N/A"} |
              </span>
              <span>
                Writing:{" "}
                {lang.writingRating ? `${lang.writingRating}/10` : "N/A"} |
              </span>
            </div>
            {lang.certificate ? (
              <>
                <span className="ms-4">
                  Language Certificate: {lang.certificate}
                </span>
                {lang.subLangCertificateName && (
                  <span className="ms-4">- {lang.subLangCertificateName}</span>
                )}
              </>
            ) : (
              <>Language Certificate: Not Applicable</>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

type ApplicantStrongPointProps = ComponentProps<"div"> & {
  data: {
    strongPoint: string;
  };
};
// Component to displany
const ApplicantStrongPoint = ({ data, ...rest }: ApplicantStrongPointProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">My Strong Point</div>
      <BasicTextEditor
        className="text-justify"
        readonly={true}
        editorVal={data.strongPoint}
      />
    </div>
  );
};

type ApplicantWorkExperienceProps = ComponentProps<"div"> & {
  data: Array<{
    positionName: string;
    companyName: string;
    industry: string;
    address: string;
    employmentDate: string;
    workDescription: string;
  }>;
};
const ApplicantWorkExperience = ({
  data,
  ...rest
}: ApplicantWorkExperienceProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Work Experience</div>
      <div className="flex flex-col m-4">
        {data.map((workexp, index) => (
          <div key={index} className="flex gap-8">
            <BadgeCheck className="min-w-8" />
            <div className="flex flex-col">
              <div className="flex">
                <span className="min-w-36">Position:</span>
                <span className="font-bold">{workexp.positionName}</span>
              </div>
              <div className="flex">
                <span className="min-w-36">Company:</span>
                <span className="font-bold">{workexp.companyName}</span>
              </div>
              <div className="flex">
                <span className="min-w-36">Industry:</span>
                <span className="font-bold">{workexp.industry}</span>
              </div>
              <div className="flex">
                <span className="min-w-36">Location:</span>
                <span className="font-bold">{workexp.address}</span>
              </div>
              <div className="flex">
                <span className="min-w-36">Employment Date:</span>
                <span className="font-bold">{workexp.employmentDate}</span>
              </div>
              <BasicTextEditor
                readonly={true}
                className="text-justify"
                editorVal={workexp.workDescription}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

type ApplicantEducationProps = ComponentProps<"div"> & {
  data: Array<{
    educationLevel: string;
    institute: string;
    course: string;
    major: string;
    yearFrom: string;
    yearTo: string;
    educationStatus: string;
  }>;
};
const ApplicantEducation = ({ data, ...rest }: ApplicantEducationProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Education</div>
      <div className="flex flex-col gap-4 m-4">
        {data.map((education, index) => (
          <div key={index} className="flex items-start gap-3 my-3">
            <div>
              <School size={20} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground font-bold flex flex-col">
                <span className="text-base">{education.educationLevel}</span>
                <span>{education.institute}</span>
              </div>
              <h3 className="text-sm text-muted-foreground">
                {education.course && (
                  <div className="flex flex-col">
                    <span>{education.course}</span>
                    <span>Major: {education.major}</span>
                  </div>
                )}{" "}
              </h3>
              {education.yearFrom && (
                <p className="text-sm text-muted-foreground">
                  {education.yearFrom &&
                    formatDateMonthYear(education.yearFrom)}{" "}
                  -{" "}
                  {education.yearTo
                    ? formatDateMonthYear(education.yearTo)
                    : "N/A"}
                </p>
              )}

              <p className="text-sm text-muted-foreground">
                {education.educationStatus === "complete"
                  ? "Completed"
                  : "Incomplete"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

type ApplicantLicensesProps = ComponentProps<"div"> & {
  data: Array<{
    licenseName: string;
  }>;
};
const ApplicantLicenses = ({ data, ...rest }: ApplicantLicensesProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Licenses</div>
      <div className="flex flex-col gap-4 m-4">
        {data.map((licert, index) => (
          <div key={index} className="flex gap-2">
            <IdCard />
            <div>{licert.licenseName}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

type ApplicantCertificatesProps = ComponentProps<"div"> & {
  data: Array<{
    certName: string;
  }>;
};
const ApplicantCertificates = ({
  data,
  ...rest
}: ApplicantCertificatesProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Licenses</div>
      <div className="flex flex-col gap-4 m-4">
        {data.map((cert, index) => (
          <div key={cert} className="flex gap-2">
            <Award />
            <div>{cert.certName}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

type ApplicantSkillsProps = ComponentProps<"div"> & {
  data: Array<string>;
};
const ApplicantSkills = ({ data, ...rest }: ApplicantSkillsProps) => {
  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Skills</div>
      <div className="ml-4 flex flex-wrap gap-2 py-2">
        {data.map((skill, index) => (
          <Badge className="text-center w-fit" variant={"outline"} key={index}>
            {skill}
          </Badge>
        ))}
      </div>
    </div>
  );
};

type ApplicantUploadsProps = ComponentProps<"div"> & {
  data: Array<{
    fileTypeId: number;
    fileName: string;
    filePath: string;
  }>;
};
const ApplicantUploads = ({ data, ...rest }: ApplicantUploadsProps) => {
  const [applicantFiles, setApplicantFiles] = useState<
    Record<number, Array<{ fileName: string; filePath: string }>>
  >({});
  const handleSetFiles = useCallback(() => {
    let emptyObj: Record<
      number,
      Array<{ fileName: string; filePath: string }>
    > = {};
    data.forEach((file) => {
      if (!emptyObj[file.fileTypeId]) {
        emptyObj[file.fileTypeId] = [file];
      } else {
        emptyObj[file.fileTypeId] = [...emptyObj[file.fileTypeId], file];
      }
    });
    setApplicantFiles(emptyObj);
  }, []);

  useEffect(() => {
    handleSetFiles();
    console.log(applicantFiles);
  }, []);

  const handleViewFile = (e: any, filePath: string) => {
    e.preventDefault();
    window.open(filePath, "_blank");
  };

  return (
    <div className="text-sm px-4 mt-4" {...rest}>
      <div className="text-base font-bold">Uploads</div>
      <div className="flex flex-col gap-2 m-4">
        {Object.keys(applicantFiles).map((fileTypeId) => {
          const fileTypeName = (() => {
            switch (Number(fileTypeId)) {
              case 1:
                return "English Resume";
              case 2:
                return "Foreign Resume";
              case 3:
                return "Certificate";
              case 4:
                return "Portfolio";
              default:
                return "Others";
            }
          })();
          return (
            <div key={fileTypeId}>
              <div className="text-lg font-semibold text-muted-foreground">
                {fileTypeName}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {applicantFiles[fileTypeId as any].map((file, findex) => {
                  const fileIcon = (() => {
                    if (file.fileName.endsWith(".xslx"))
                      return (
                        <FaFileExcel className="text-green-300" size={100} />
                      );
                    if (file.fileName.endsWith(".pdf"))
                      return <FaFilePdf className="text-red-500" size={100} />;

                    return <File size={100} />;
                  })();
                  return (
                    <div className="break-all space-y-2" key={findex}>
                      <Card className="min-h-32">
                        <CardContent className="py-3 px-3 space-y-2">
                          <div className="flex justify-center items-center gap-3 ">
                            {file.fileName.endsWith(".pdf") ? (
                              fileIcon
                            ) : (
                              <File size={100} />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                      <div className="flex justify-between gap-8 max-h-8">
                        <span className="line-clamp-2 text-xs font-semibold">
                          {file.fileName}
                        </span>
                        <Button
                          onClick={(e) => handleViewFile(e, file.filePath)}
                          variant={"secondary"}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export { PreviewProfileDialogApplicant, PreviewProfileDialogAdmin };
