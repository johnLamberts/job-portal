import * as React from "react";
import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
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
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import useMediaQuery from "@/hooks/use-media-query";

interface IIndustry {
  limit: number;
  offset: number;
  totalFound: number;
  content: { id: string; label: string }[];
}

interface Props {
  placeholderVal: string;
  value?: string;
  onSelectIndustry: (val: string) => void;
}

const ComboBoxIndustry = ({
  placeholderVal,
  value,
  onSelectIndustry,
}: Props) => {
  const { data: industries } = useQuery({
    queryFn: async () => {
      const response = await axios.get<IIndustry>(
        "https://api.smartrecruiters.com/v1/industries",
      );
      return response.data;
    },
    queryKey: ["industries"],
    staleTime: Infinity,
  });
  const [open, setOpen] = React.useState(false);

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
          {value && industries
            ? industries.content.find((industry) => industry.label == value)
                ?.label
            : placeholderVal}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command shouldFilter={true}>
          <CommandInput placeholder="Search industry..." className="h-9" />
          <CommandList>
            <CommandEmpty>No province found.</CommandEmpty>
            <CommandGroup>
              {industries?.content.map((industry) => (
                <CommandItem
                  key={industry.label}
                  value={industry.label}
                  onSelect={(currentValue) => {
                    onSelectIndustry(industry.label);
                    setOpen(false);
                  }}
                >
                  {industry.label}
                  <CheckIcon
                    className={cn(
                      "ml-auto h-4 w-4",
                      value === industry.label ? "opacity-100" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxIndustry;
