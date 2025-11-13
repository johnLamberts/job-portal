import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { formatDate } from "@/helpers/dateFormatter";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { GraduationCap } from "lucide-react";

interface ApplicantDegreeProps {
  education: IApplicantProfile["applicantEducations"];
}

const ApplicantEducation = ({ education }: ApplicantDegreeProps) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2">
        <GraduationCap className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Education</h3>
      </div>
      {education ? (
        <>
          <div className="grid grid-cols pl-6">
            {education?.map((education, index) => {
              return (
                <Card key={index} className="hover:shadow-md mb-3">
                  <CardContent className="p-3 flex justify-between items-start">
                    <div>
                      {education.course != null || "" ? (
                        <div>
                          <CardDescription className="font-bold">
                            PhD Program :{" "}
                            <span className="font-normal">
                              {education.phdProgram != null
                                ? education.phdProgram
                                : "N/A"}
                            </span>
                          </CardDescription>
                          <CardDescription className="font-bold">
                            PhD Specialization:{" "}
                            <span className="font-normal">
                              {education.phDSpecialization != null
                                ? education.phDSpecialization
                                : "N/A"}
                            </span>
                          </CardDescription>

                          <CardDescription className="font-bold">
                            Course:{" "}
                            <span className="font-normal">
                              {education.course}
                            </span>
                          </CardDescription>
                          <CardDescription className="font-bold">
                            Degree:{" "}
                            <span className="font-normal">
                              {education.major}
                            </span>
                          </CardDescription>
                          <CardDescription className="font-bold">
                            University:{" "}
                            <span className="font-normal">
                              {education.university}
                            </span>
                          </CardDescription>
                        </div>
                      ) : (
                        <div>
                          <CardDescription className="font-bold">
                            Level:{" "}
                            <span className="font-normal">
                              {education.level}
                            </span>
                          </CardDescription>
                          <CardDescription className="font-bold">
                            University:{" "}
                            <span className="font-normal">
                              {education.university}
                            </span>
                          </CardDescription>
                          {/* <CardDescription className="font-bold">Degree: <span className="font-normal">{education.major}</span></CardDescription> */}
                        </div>
                      )}

                      <CardDescription className="font-bold">
                        Year:{" "}
                        <span className="font-normal">
                          {formatDate(education.dateFrom)} -{" "}
                          {formatDate(education.dateUntil)}
                        </span>
                      </CardDescription>
                    </div>
                    <CardDescription className="font-bold">
                      Uploaded:{" "}
                      <span className="font-normal underline">
                        {education.mainCertificationName} -{" "}
                        {education.subCertificationName}
                      </span>
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex justify-center">
          <p className="text-sm text-muted-foreground italic">
            No education added.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantEducation;
