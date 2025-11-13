import { CaretSortIcon } from "@radix-ui/react-icons";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import useMediaQuery from "@/hooks/use-media-query";
import { useState } from "react";

// interface IWorkSetup {
//   limit: number;
//   offset: number;
//   totalFound: number;
//   content: { id: string; label: string }[];
// }

interface Props {
  placeholderVal: string;
  value?: string;
  onSelectWorkSchedule: (val: string) => void;
}

const ComboBoxWorkSchedule = ({
  placeholderVal,
  value,
  onSelectWorkSchedule,
}: Props) => {
  const [open, setOpen] = useState(false);

  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          size={isDesktop ? "default" : "sm"}
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value ? value : placeholderVal}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command shouldFilter={true}>
          <CommandInput placeholder="Search Work Schedule..." className="h-9" />
          <CommandList>
            <CommandEmpty>No Work Schedule found.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value={"DayShift"}
                onSelect={(val) => {
                  onSelectWorkSchedule(val);
                  setOpen(false);
                }}
              >
                {"DayShift"}
              </CommandItem>
              <CommandItem
                value={"NightShift"}
                onSelect={(val) => {
                  onSelectWorkSchedule(val);
                  setOpen(false);
                }}
              >
                {"NightShift"}
              </CommandItem>
              <CommandItem
                value={"Shifting"}
                onSelect={(val) => {
                  onSelectWorkSchedule(val);
                  setOpen(false);
                }}
              >
                {"Shifting"}
              </CommandItem>
              <CommandItem
                value={"Flexible"}
                onSelect={(val) => {
                  onSelectWorkSchedule(val);
                  setOpen(false);
                }}
              >
                {"Flexible"}
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxWorkSchedule;
