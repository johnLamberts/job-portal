import { useState } from "react";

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
import { applicantApi } from "@/services/axiosInstance";
import { ListFilter, PlusCircle } from "lucide-react";
import useMediaQuery from "@/hooks/use-media-query";

interface m_EmploymentType {
  id: number;
  name: string;
}

type Props = {
  onSelectPrefEmpType: (
    employmentTypeId: number,
    employmentTypeName: string,
  ) => void;
  selectedPrefEmpType: { employmentTypeName: string }[];
};
const ComboBoxPreferredEmploymentType = ({
  onSelectPrefEmpType,
  selectedPrefEmpType,
}: Props) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [open, setOpen] = useState(false);

  const { data: employmentTypes } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<m_EmploymentType[]>(
        "/api/masters/employment-types",
      );
      return response.data;
    },
    queryKey: ["employmentTypes"],
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  const isEmpTypeSelected = (empTypeName: string) => {
    const foundSelectedPrefEmpType = selectedPrefEmpType.find(
      (empType) => empType.employmentTypeName === empTypeName,
    );

    if (foundSelectedPrefEmpType == undefined) {
      return false;
    }

    return true;
  };

  if (isDesktop) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="text-muted-foreground border-input justify-between"
          >
            {selectedPrefEmpType.length > 0
              ? "Click to add more "
              : "Select Employment type..."}

            {selectedPrefEmpType.length > 0 ? (
              <PlusCircle className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            ) : (
              <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className=" p-0">
          <Command className="w-full" shouldFilter={true}>
            <CommandInput
              placeholder="Search Employment type..."
              className="h-9"
            />
            <CommandList>
              <CommandEmpty>No employment type found.</CommandEmpty>
              <CommandGroup>
                {employmentTypes &&
                  employmentTypes.map((empType) => (
                    <CommandItem
                      key={empType.name}
                      value={empType.name}
                      onSelect={(currentValue) => {
                        if (!isEmpTypeSelected(empType.name)) {
                          onSelectPrefEmpType(empType.id, empType.name);
                          setOpen(false);
                        }
                      }}
                    >
                      {empType.name}
                      <CheckIcon
                        className={cn(
                          "ml-auto h-4 w-4",
                          isEmpTypeSelected(empType.name)
                            ? "opacity-100"
                            : "opacity-0",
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          size={"sm"}
          aria-expanded={open}
          className="text-muted-foreground border-input justify-between"
        >
          {selectedPrefEmpType.length > 0 ? "Add more " : "Emp type"}

          {selectedPrefEmpType.length > 0 ? (
            <PlusCircle className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          ) : (
            <ListFilter className="ml-2 h-4 w-4 shrink-0" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command className="w-full" shouldFilter={true}>
          <CommandInput placeholder="Search job..." className="h-9" />
          <CommandList>
            <CommandEmpty>No employment type found.</CommandEmpty>
            <CommandGroup>
              {employmentTypes &&
                employmentTypes.map((empType) => (
                  <CommandItem
                    key={empType.name}
                    value={empType.name}
                    onSelect={(currentValue) => {
                      if (!isEmpTypeSelected(empType.name)) {
                        onSelectPrefEmpType(empType.id, empType.name);
                        setOpen(false);
                      }
                    }}
                  >
                    {empType.name}
                    <CheckIcon
                      className={cn(
                        "ml-auto h-4 w-4",
                        isEmpTypeSelected(empType.name)
                          ? "opacity-100"
                          : "opacity-0",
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

export default ComboBoxPreferredEmploymentType;
