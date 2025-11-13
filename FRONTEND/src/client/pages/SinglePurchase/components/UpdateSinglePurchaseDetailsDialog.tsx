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

interface SinglePurchaseDetails {
  id: number;
  name: string;
  pricePerJobAdCredits: number;
  pricePerScoutEmailCredits: number;
  pricePerBannerAdCredits: number;
  pricePerVideoAdCredits: number;
}

interface UpdateSinglePurchaseDetailsDialog {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  singlePurchaseInfo: SinglePurchaseDetails | null;
}

const UpdateSinglePurchaseDetails = ({
  isOpen,
  onOpenChange,
  singlePurchaseInfo,
}: UpdateSinglePurchaseDetailsDialog) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update Single Purchase Details</DialogTitle>
        <div className="flex flex-col gap-1">
          <DialogDescription className="text-base text-muted-foreground">
            Plan Name: {singlePurchaseInfo?.name}
          </DialogDescription>
        </div>
        {/* Package Form */}
        <form className="space-y-4 text-foreground">
          {/* Package Price */}
          <div className="flex justify-between items-center">
            <Label
              htmlFor="perJobAdCredit"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <BriefcaseBusiness size={24} />
              Price per Job Ad Credit:
            </Label>
            <Input
              id="perJobAdCredit"
              type="number"
              defaultValue={singlePurchaseInfo?.pricePerJobAdCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          {/* Package Credits Information */}
          <div className="flex justify-between items-center">
            <Label
              htmlFor="perScoutEmailCredit"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <Mail size={24} />
              Price per Scout Email Credit:
            </Label>
            <Input
              id="perScoutEmailCredit"
              type="number"
              defaultValue={singlePurchaseInfo?.pricePerScoutEmailCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          <div className="flex justify-between items-center">
            <Label
              htmlFor="perBannerAdCredit"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <BetweenVerticalStart size={24} />
              Price per Banner Ad Credit:
            </Label>
            <Input
              id="perBannerAdCredit"
              type="number"
              defaultValue={singlePurchaseInfo?.pricePerBannerAdCredits}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div>

          <div className="flex justify-between items-center">
            <Label
              htmlFor="perVideoAdCredit"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <Video size={24} />
              Price per Video Ad Credit:
            </Label>
            <Input
              id="bannerAdCredits"
              type="number"
              defaultValue={singlePurchaseInfo?.pricePerVideoAdCredits}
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

export default UpdateSinglePurchaseDetails;
