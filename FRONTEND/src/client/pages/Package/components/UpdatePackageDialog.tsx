import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  BetweenVerticalStart,
  BriefcaseBusiness,
  DollarSign,
  Mail,
  Notebook,
  Video,
} from "lucide-react";
import { DialogDescription } from "@radix-ui/react-dialog";

interface Package {
  id: number;
  name: string;
  monthValidity: number;
  noOfJobAdCredits: number;
  noOfScoutEmailCredits: number;
  noOfBannerAdCredits: number;
  noOfVideoAdCredits: number;
  price: number;
}

interface UpdatePackageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  packageInfo: Package | null;
}

const UpdatePackageDialog = ({
  isOpen,
  onOpenChange,
  packageInfo,
}: UpdatePackageDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Package Details</DialogTitle>
        <div className="flex flex-col gap-1">
          {/* <DialogDescription className="text-base text-muted-foreground">
            <span className="font-bold">Package ID:</span> {packageInfo?.id}
          </DialogDescription> */}
          <DialogDescription className="text-base text-muted-foreground">
            <span className="font-bold">Package Name: </span>
            {packageInfo?.name}
          </DialogDescription>
          <DialogDescription className="text-base text-muted-foreground">
            <span className="font-bold">Validity: </span>
            {packageInfo?.monthValidity}{" "}
            {packageInfo != null && packageInfo.monthValidity > 1
              ? "months"
              : "month"}
          </DialogDescription>
        </div>
        {/* Package Form */}
        <form className="space-y-4 text-foreground">
          {/* Package Price */}
          <div className="flex justify-between items-center">
            <Label
              htmlFor="price"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <DollarSign size={20} />
              Price:
            </Label>
            <Input
              id="price"
              type="number"
              defaultValue={packageInfo?.price}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          {/* Package Credits Information */}
          <div className="flex justify-between items-center">
            <Label
              htmlFor="jobAdCredits"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <BriefcaseBusiness size={20} />
              No. of Job Ad Credits:
            </Label>
            <Input
              id="jobAdCredits"
              type="number"
              defaultValue={packageInfo?.noOfJobAdCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          <div className="flex justify-between items-center">
            <Label
              htmlFor="scoutEmailCredits"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <Mail size={20} />
              No. of Scout Email Credits:
            </Label>
            <Input
              id="scoutEmailCredits"
              type="number"
              defaultValue={packageInfo?.noOfScoutEmailCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          <div className="flex justify-between items-center">
            <Label
              htmlFor="bannerAdCredits"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <BetweenVerticalStart size={20} />
              No. of Banner Ad Credits:
            </Label>
            <Input
              id="bannerAdCredits"
              type="number"
              defaultValue={packageInfo?.noOfBannerAdCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          <div className="flex justify-between items-center">
            <Label
              htmlFor="videoAdCredits"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <Video size={20} />
              No. of Video Ad Credits:
            </Label>
            <Input
              id="videoAdCredits"
              type="number"
              defaultValue={packageInfo?.noOfVideoAdCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label
              htmlFor="videoAdCredits"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <Notebook size={20} />
              Remarks
            </Label>
            <Textarea rows={5}></Textarea>
          </div>

          <DialogFooter>
            {/* Send and Cancel Buttons */}
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenChange(false);
                }}
              >
                Cancel
              </Button>
              {/* Alert Dialog Confirmation */}
              <Button
                variant="default"
                onClick={(e) => {
                  e.preventDefault();
                  /* Logic to send email */
                  onOpenChange(false);
                }}
              >
                Save
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdatePackageDialog;
