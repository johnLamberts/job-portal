import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Ellipsis } from "lucide-react";
import { useState } from "react";

type TagsPopoverProps = { artcTags: string };
const TagsPopover = ({ artcTags }: TagsPopoverProps) => {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        onMouseEnter={() => {
          setOpen(true);
        }}
        onMouseLeave={() => {
          setOpen(false);
        }}
        asChild
      >
        <Button variant={"ghost"} className="text-primary">
          <Ellipsis />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="w-fit"
      >
        <ScrollArea viewportRef={null} className="w-fit">
          <div className={`w-fit flex flex-col max-h-[300px] gap-2 `}>
            {artcTags
              .split(",")
              .slice(3, artcTags.split(",").length)
              .map((tag, index) => (
                <div
                  className="rounded-md bg-zinc-100 text-primary  hover:bg-green-200 transition-all duration-300 hover:cursor-pointer px-4 text-lg flex gap-2 items-center shadow-md break-all max-w-[300px] justify-center"
                  key={index}
                >
                  {tag}
                </div>
              ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default TagsPopover;
