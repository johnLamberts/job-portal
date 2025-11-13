import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  getGenerateResume,
  getRawResume,
} from "@/services/admin/applicant/applicant-service";
import { useMutation } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  applicantId: string | null;
};

const DownloadProfileSelectionDialog = ({
  isOpen,
  onOpenChange,
  applicantId,
}: Props) => {
  const [isDownloadSuccessOpen, setIsDownloadSuccessOpen] =
    useState<boolean>(false);
  const [resumeType, setResumeType] = useState<number>(0);
  const handleDownloadResume = async () => {
    await getRawResume(applicantId, resumeType);
  };
  const handleGenerateResume = async () => {
    generateResumeMutation.mutate(applicantId, resumeType);
    //await getGenerateResume(applicantId, resumeType);
  };

  const generateResumeMutation = useMutation({
    mutationFn: getGenerateResume,
    onMutate: () =>
      toast.loading("Generating resume....", { id: "generate-resume" }),
    onSuccess: (success: any) => {
      toast.dismiss("generate-resume");
      toast.success("Successfully generate resume");
    },
    onError: (error: any) => {
      toast.dismiss("generate-resume");
      toast.error(error?.response?.data?.message || "Error generating resume");
    },
  });
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-[35vw] rounded-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Download Profile
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 my-4">
          <Card
            className="hover:shadow-sm hover:shadow-primary"
            onClick={() => {}}
          >
            <CardContent className="pt-6">
              <div className="flex flex-col gap-2 justify-center items-center text-center">
                <CardTitle className="text-muted-foreground">
                  {/* Wrap the text and RadioGroup in a flex-col container with a gap */}
                  <div className="flex flex-col gap-y-2">
                    <span>Raw Resume</span>
                    <RadioGroup
                      defaultValue="englishResume"
                      className="flex space-x-4 ml-4"
                      onClick={(e) => setResumeType(e.target.value)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="1"
                          id="r1"
                          onClick={() => setResumeType(1)}
                        />
                        <Label htmlFor="r1" className="text-nowrap">
                          English Resume
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem
                          value="2"
                          id="r2"
                          onClick={() => setResumeType(2)}
                        />
                        <Label htmlFor="r2" className="text-nowrap">
                          Foreign Resume
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </CardTitle>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button
                size="icon"
                className="hover:scale-110 transition-all duration-200 ease-out"
                onClick={handleDownloadResume}
              >
                <Download />
              </Button>
            </CardFooter>
          </Card>

          <Card
            className="hover:shadow-sm hover:shadow-primary"
            onClick={() => {}}
          >
            <CardContent className="pt-6">
              <div className="flex flex-col gap-2 justify-center items-center text-center">
                <CardTitle className="text-muted-foreground">
                  Auto Generated Resume
                </CardTitle>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button
                size="icon"
                className="hover:scale-110 transition-all duration-200 ease-out"
                onClick={handleGenerateResume}
              >
                <Download />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DownloadProfileSelectionDialog;
