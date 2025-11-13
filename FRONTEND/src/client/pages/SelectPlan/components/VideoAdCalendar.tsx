import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const VideoAdCalendar = ({ isOpen, onOpenChange }: Props) => {
  const [isVideoCalendarOpen, setIsVideoCalendarOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Select Your Schedule</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          You have{" "}
          <span className="text-foreground font-semibold">
            2 video ad credits
          </span>{" "}
          left.
        </DialogDescription>
        {/* <div
        className="w-full h-[500px] border-none shadow-none rounded cursor-pointer bg-cover bg-center border-neutral-300 hover:shadow-yellow-200 hover:shadow-md overflow-hidden"
        style={{
          backgroundImage: `https://codesandbox.io/api/v1/sandboxes/j226j/screenshot.png`,
        }}
      ></div> */}

        <div className="flex justify-center">
          <Calendar mode="multiple" className="rounded-md border " />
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

export default VideoAdCalendar;
