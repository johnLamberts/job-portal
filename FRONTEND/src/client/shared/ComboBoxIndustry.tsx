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

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  className?: string;
  onSelectedIndustry: (industry: string) => void;
  selectedIndustries: {
    name: string;
  }[];
}

const ComboBoxIndustry = ({
  value,
  onSelectedIndustry,
  selectedIndustries,
  ...props
}: Props) => {
  const [open, setOpen] = React.useState(false);
  const [industries, setIndustries] = React.useState<
    { label: string; value: string }[]
  >([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch industries from the REST API
  React.useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const response = await fetch(
          "https://api.smartrecruiters.com/v1/industries"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch industries");
        }
        const data = await response.json();
        const mappedIndustries = data.content.map((industry: any) => ({
          label: industry.label,
          value: industry.id,
        }));
        setIndustries(mappedIndustries);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIndustries();
  }, []);

  const isIndustrySelected = (industryName: string) => {
    return selectedIndustries.some(
      (industry) => industry.name === industryName
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          {...props}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full text-foreground justify-between"
        >
          {value
            ? industries.find((industry) => industry.label === value)?.label
            : "Select Industry..."}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Command className="w-full">
          <CommandInput placeholder="Search Industry..." className="h-9" />
          <CommandList>
            {loading && <CommandEmpty>Loading industries...</CommandEmpty>}
            {error && <CommandEmpty>Error: {error}</CommandEmpty>}
            {!loading && !error && (
              <CommandGroup>
                {industries.map((industry) => (
                  <CommandItem
                    key={industry.value}
                    value={industry.label}
                    onSelect={() => {
                      if (
                        !selectedIndustries.find(
                          (selectedIndustry) =>
                            selectedIndustry.name == industry.label
                        )
                      ) {
                        onSelectedIndustry(industry.label);
                        setOpen(false);
                      }
                    }}
                  >
                    {industry.label}
                    <CheckIcon
                      className={cn(
                        "ml-auto h-4 w-4",
                        isIndustrySelected(industry.label)
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxIndustry;
