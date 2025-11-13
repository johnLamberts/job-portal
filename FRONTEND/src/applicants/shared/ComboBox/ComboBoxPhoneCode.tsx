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
import { LegacyRef, useState } from "react";

const codes = [
  {
    value: "+1",
    label: "United States (+1)",
  },
  {
    value: "+44",
    label: "United Kingdom (+44)",
  },
  {
    value: "+61",
    label: "Australia (+61)",
  },
  {
    value: "+49",
    label: "Germany (+49)",
  },
  {
    value: "+33",
    label: "France (+33)",
  },
  {
    value: "+81",
    label: "Japan (+81)",
  },
  {
    value: "+91",
    label: "India (+91)",
  },
  {
    value: "+86",
    label: "China (+86)",
  },
  {
    value: "+55",
    label: "Brazil (+55)",
  },
  {
    value: "+34",
    label: "Spain (+34)",
  },
  {
    value: "+39",
    label: "Italy (+39)",
  },
  {
    value: "+27",
    label: "South Africa (+27)",
  },
  {
    value: "+82",
    label: "South Korea (+82)",
  },
  {
    value: "+65",
    label: "Singapore (+65)",
  },
  {
    value: "+63",
    label: "Philippines (+63)",
  },
];

interface Props {
  value: string;
  onSelectCode: (value: string) => void;
  triggerRef: LegacyRef<HTMLButtonElement>;
}

export function ComboBoxPhoneCode({ value, onSelectCode, triggerRef }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          ref={triggerRef}
          className="w-full justify-between text-muted-foreground"
        >
          {value
            ? codes.find((code) => code.value === value)?.label
            : "Select code..."}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command shouldFilter={true}>
          <CommandInput placeholder="Search code..." className="h-9" />
          <CommandList>
            <CommandEmpty>No code found.</CommandEmpty>
            <CommandGroup>
              {codes.map((code) => (
                <CommandItem
                  key={code.label}
                  value={code.label}
                  onSelect={() => {
                    onSelectCode(code.value);
                    setOpen(false);
                  }}
                >
                  {code.label}
                  <CheckIcon
                    className={cn(
                      "ml-auto h-4 w-4",
                      value === code.value ? "opacity-100" : "opacity-0",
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
}
