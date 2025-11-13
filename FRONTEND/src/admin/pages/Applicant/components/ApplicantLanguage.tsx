import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { Globe } from "lucide-react";

interface ApplicantLanguageProps {
  languages: IApplicantProfile["applicantLanguages"];
}
const ApplicantLanguage = ({ languages }: ApplicantLanguageProps) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2 mb-2">
        <Globe className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Languages</h3>
      </div>
      {languages ? (
        <>
          <div className="grid grid-cols pl-6">
            {languages?.map((language, index) => (
              <Card key={index} className="hover:shadow-md mb-3">
                <CardContent className="p-3 flex justify-between items-start">
                  <div>
                    {/* <CardDescription className="font-bold">{language.order.toUpperCase()} Language: <span className="font-normal">{language.name}</span></CardDescription> */}
                    <CardDescription className="font-bold ">
                      Speaking Fluency:{" "}
                      <span className="font-normal">
                        {language.speakingRating}
                      </span>
                    </CardDescription>
                    <CardDescription className="font-bold ">
                      Writing Fluency:{" "}
                      <span className="font-normal">
                        {language.writingRating}
                      </span>
                    </CardDescription>
                    <CardDescription className="font-bold ">
                      Listening Fluency:{" "}
                      <span className="font-normal">
                        {language.listeningRating}
                      </span>
                    </CardDescription>
                  </div>
                  <CardDescription className="font-bold">
                    Uploaded:{" "}
                    <span className="font-normal underline">
                      {language.mainLangCertificateName} -{" "}
                      {language.subLangCertificateName}
                    </span>
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <div className="flex justify-center">
          <p className="text-sm text-muted-foreground italic">
            No languages added.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantLanguage;
