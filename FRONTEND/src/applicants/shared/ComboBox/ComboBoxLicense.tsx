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
import { cn } from "@/lib/utils";
import { applicantApi } from "@/services/axiosInstance";
import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { Certificate } from "tls";

interface Props {
  value: number | undefined | null;
  onSelectLicense: (id: number) => void;
  selectedLicenses: Array<number | null | undefined>;
}

// const licenses = [
//   {
//     value: 1,
//     label: "Registered Nurse (RN)",
//   },
//   {
//     value: 2,
//     label: "Certified Public Accountant (CPA)",
//   },
//   {
//     value: 3,
//     label: "Professional Engineer (PE)",
//   },
//   {
//     value: 4,
//     label: "Licensed Practical Nurse (LPN)",
//   },
//   {
//     value: 5,
//     label: "Licensed Clinical Social Worker (LCSW)",
//   },
//   {
//     value: 6,
//     label: "Certified Information Systems Security Professional (CISSP)",
//   },
//   {
//     value: 7,
//     label: "Project Management Professional (PMP)",
//   },
//   {
//     value: 8,
//     label: "Commercial Pilot License (CPL)",
//   },
//   {
//     value: 9,
//     label: "Certified Teacher License",
//   },
//   {
//     value: 10,
//     label: "Real Estate Broker License",
//   },
//   {
//     value: 11,
//     label: "Certified Fitness Trainer (CFT)",
//   },
//   {
//     value: 12,
//     label: "Attorney License",
//   },
//   {
//     value: 13,
//     label: "Architectural License",
//   },
//   {
//     value: 14,
//     label: "Pharmacist License",
//   },
//   {
//     value: 15,
//     label: "Veterinarian License",
//   },
//   {
//     value: 16,
//     label: "Medical Doctor (MD)",
//   },
//   {
//     value: 17,
//     label: "Certified Scrum Master (CSM)",
//   },
//   {
//     value: 18,
//     label: "Certified Electrician",
//   },
//   {
//     value: 19,
//     label: "Dental Hygienist License",
//   },
//   {
//     value: 20,
//     label: "Certified Data Analyst (CDA)",
//   },
// ];
type License = {
  id: number;
  name: string;
};

const ComboBoxLicense = ({
  value,
  onSelectLicense,
  selectedLicenses,
}: Props) => {
  const [open, setOpen] = React.useState(false);
  const { data: licenses, isSuccess } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<License[]>(
        "/api/masters/licenses",
      );
      return response.data;
    },
    queryKey: ["licenses"],
    staleTime: Infinity,
  });
  if (!isSuccess) return <></>;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className=" justify-between text-muted-foreground"
        >
          <div className="w-full text-ellipsis overflow-hidden text-left">
            {value
              ? licenses.find((license) => license.id === value)?.name
              : value === 0
                ? "Others"
                : "Select license..."}
          </div>
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command>
          <CommandInput placeholder="Search license..." className="h-9" />
          <CommandList>
            <CommandEmpty>No license found.</CommandEmpty>
            <CommandGroup>
              {licenses
                .filter((l) => !selectedLicenses.some((sl) => sl === l.id))
                .map((license) => {
                  if (license.id !== 0)
                    return (
                      <CommandItem
                        key={license.name}
                        value={license.name}
                        onSelect={(currentValue) => {
                          onSelectLicense(license.id);
                          setOpen(false);
                        }}
                      >
                        {license.name}
                        <CheckIcon
                          className={cn(
                            "ml-auto h-4 w-4",
                            value === license.id ? "opacity-100" : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    );
                })}
            </CommandGroup>
          </CommandList>
        </Command>
        <Command>
          <CommandList>
            <CommandGroup>
              <CommandItem
                onSelect={() => {
                  onSelectLicense(0);
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                Others
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
export default ComboBoxLicense;
