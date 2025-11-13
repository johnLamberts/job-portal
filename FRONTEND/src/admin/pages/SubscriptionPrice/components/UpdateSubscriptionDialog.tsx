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
import { ScrollArea } from "@/components/ui/scroll-area";

interface Subscription {
  id: number;
  name: string;
  noOfJobAdCredits: number;
  noOfScoutEmailCredits: number;
  noOfBannerAdCredits: number;
  noOfVideoAdCredits: number;
  price: number;
}

interface UpdateSubscriptionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  subscriptionInfo: Subscription | null;
}

const UpdateSubscriptionDialog = ({
  isOpen,
  onOpenChange,
  subscriptionInfo,
}: UpdateSubscriptionDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent pr-0">
        <DialogTitle>Update Subscription Details</DialogTitle>
        <div className="flex flex-col gap-1">
          <DialogDescription className="text-base text-muted-foreground">
            <span className="font-bold">Plan Name:</span>{" "}
            {subscriptionInfo?.name}
          </DialogDescription>
        </div>
        <ScrollArea className="h-[calc(100vh-170px)] pr-6">
          {/* Package Form */}
          <form className="space-y-4 text-foreground">
            {/* Package Price */}
            {/* <div className="flex  justify-between items-center">
            <Label
              htmlFor="price"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              <DollarSign size={24} />
              Price:
            </Label>
            <Input
              id="price"
              type="number"
              defaultValue={subscriptionInfo?.price}
              className="w-3/12 mt-1 p-2 border rounded text-end"
            />
          </div> */}

            {/* Package Credits Information */}
            <div className="flex justify-between items-center">
              <Label
                htmlFor="jobAdCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Min. No. of Job Ad Credits:
              </Label>
              <Input
                id="jobAdCredits"
                type="number"
                defaultValue={0}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="jobAdCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Max No. of Job Ad Credits:
              </Label>
              <Input
                id="jobAdCredits"
                type="number"
                defaultValue={subscriptionInfo?.noOfJobAdCredits}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="scoutEmailCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <Mail size={24} />
                Min. No. of Scout Email Credits:
              </Label>
              <Input
                id="scoutEmailCredits"
                type="number"
                defaultValue={0}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="scoutEmailCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <Mail size={24} />
                Max No. of Scout Email Credits:
              </Label>
              <Input
                id="scoutEmailCredits"
                type="number"
                defaultValue={subscriptionInfo?.noOfScoutEmailCredits}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="bannerAdCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BetweenVerticalStart size={24} />
                Min No. of Banner Ad Credits:
              </Label>
              <Input
                id="bannerAdCredits"
                type="number"
                defaultValue={0}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="bannerAdCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BetweenVerticalStart size={24} />
                Max No. of Banner Ad Credits:
              </Label>
              <Input
                id="bannerAdCredits"
                type="number"
                defaultValue={subscriptionInfo?.noOfBannerAdCredits}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="videoAdCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <Video size={24} />
                Min. No. of Video Ad Credits:
              </Label>
              <Input
                id="videoAdCredits"
                type="number"
                defaultValue={0}
                className="w-3/12 mt-1 p-2 border rounded text-end"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label
                htmlFor="videoAdCredits"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <Video size={24} />
                No. of Video Ad Credits:
              </Label>
              <Input
                id="videoAdCredits"
                type="number"
                defaultValue={subscriptionInfo?.noOfVideoAdCredits}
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
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateSubscriptionDialog;
