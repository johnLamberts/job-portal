import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

import BannerAdCalendar from "@/client/shared/Calendar";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const BannerCalendar = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Select Your Schedule</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          You have{" "}
          <span className="text-foreground font-semibold">
            5 banner credits
          </span>{" "}
          left.
        </DialogDescription>
        <div className="flex justify-center">
          <BannerAdCalendar />
        </div>
        <DialogFooter>
          <Button variant="default" onClick={() => onOpenChange(false)}>
            Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BannerCalendar;
