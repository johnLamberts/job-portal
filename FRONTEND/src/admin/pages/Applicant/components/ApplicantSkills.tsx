import { Badge } from "@/components/ui/badge";
import { DialogDescription } from "@/components/ui/dialog";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { Grip } from "lucide-react";

interface ApplicantSkills {
  skills: IApplicantProfile["applicantSkills"];
}

const ApplicantEducation = ({ skills }: ApplicantSkills) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2">
        <Grip className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Skills</h3>
      </div>
      <div className="flex gap-4 flex-wrap pl-6">
        {skills?.length > 0 ? (
          skills?.map((skill: any, index: number) => (
            <div key={index} className="flex items-center gap-1">
              <DialogDescription className="text-base">
                <Badge className="bg-foreground">{skill.subSkillName}</Badge>
              </DialogDescription>
            </div>
          ))
        ) : (
          <div className="flex justify-center">
            <p className="text-sm text-muted-foreground italic">
              No skills added.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
export default ApplicantEducation;
