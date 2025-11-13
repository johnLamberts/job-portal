import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "lucide-react";

type Props = {
  onNextPage: () => void;
  onPrevPage: () => void;
};

const FormPageSeven = ({ onNextPage, onPrevPage }: Props) => {
  return (
    <>
      <div className="mt-3 pr-6 relative">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Upload Files
        </DialogTitle>
        <div className="flex justify-center">
          <DialogDescription>
            You can setup this in your profile later
          </DialogDescription>
        </div>

        <ScrollArea className="h-[calc(100vh-350px)] mt-6 pr-6 pb-6">
          <form className="w-full">
            <div className="grid justify-center mb-6 gap-3">
              {/* <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  File to Upload:
                </Label>
                <RadioGroup defaultValue="default" className="flex flex-col">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="default" id="r1" />
                    <Label htmlFor="r1">Resume</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="comfortable" id="r2" />
                    <Label htmlFor="r2">Portfolio</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="compact" id="r3" />
                    <Label htmlFor="r3">Certification</Label>
                  </div>
                </RadioGroup>
              </div> */}
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col justify-start items-start gap-2 ">
                  <Label>English Resume (Optional)</Label>
                  <Input type="file" />
                  <DialogDescription className="text-muted-foreground">
                    {/* Maximum upload file size: 5MB */}
                  </DialogDescription>
                </div>

                <div className="flex flex-col justify-start items-start gap-2 ">
                  <Label>Foreign Resume (Optional)</Label>
                  <Input type="file" />
                  <DialogDescription className="text-muted-foreground">
                    {/* Maximum upload file size: 5MB */}
                  </DialogDescription>
                </div>
              </div>

              <div className="flex flex-col justify-start items-start gap-2 ">
                <Label>Portfolios (Optional)</Label>
                <Input type="file" multiple />
                <DialogDescription className="text-muted-foreground">
                  {/* Maximum upload file size: 5MB */}
                </DialogDescription>
              </div>

              <div className="flex flex-col justify-start items-start gap-2 ">
                <Label>Certificates (Optional)</Label>
                <Input type="file" multiple />
                <DialogDescription className="text-muted-foreground">
                  {/* Maximum upload file size: 5MB */}
                </DialogDescription>
              </div>
            </div>

            <div className="flex justify-center">
              <DialogDescription>
                Upload up to 5MB of any of these file types (word, excel, pdf,
                .png, .jpg)
              </DialogDescription>
            </div>

            <div className="flex justify-between items-center gap-2 mt-8">
              <Button variant="outline" onClick={() => onPrevPage()}>
                Previous
              </Button>
              <Button onClick={() => onNextPage()}>Complete</Button>
            </div>
          </form>
        </ScrollArea>
      </div>
    </>
  );
};

export default FormPageSeven;
