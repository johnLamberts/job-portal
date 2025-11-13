import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/helpers/dateFormatter";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { Briefcase, BriefcaseBusiness } from "lucide-react";

interface ApplicantExperienceProps {
  experience: IApplicantProfile["applicantExperiences"];
}

const ApplicantExperience = ({ experience }: ApplicantExperienceProps) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2 mb-2">
        <BriefcaseBusiness className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Experiences</h3>
      </div>
      {experience ? (
        <>
          <div className="grid grid-cols space-y-3 pl-6">
            {experience?.map((experience, index) => {
              return (
                <Card key={index} className="hover:shadow-md space-y-2">
                  <CardTitle>
                    <CardContent className="p-3">
                      <div className="flex justify-start items-center gap-2">
                        <Briefcase size={18} />
                        <CardTitle className="font-semibold">
                          {experience.position}
                        </CardTitle>
                      </div>
                      <div className="mt-1">
                        <CardDescription className="font-semibold">
                          Seiko-IT Solution Philippines Inc
                        </CardDescription>
                        <CardDescription className="font-semibold">
                          {formatDate(experience.start)} -{" "}
                          {formatDate(experience.end)}
                        </CardDescription>
                      </div>
                    </CardContent>
                  </CardTitle>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex justify-center">
          <p className="text-sm text-muted-foreground italic">
            No experiences added.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantExperience;
