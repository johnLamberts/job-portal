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

interface Props {
  value: string; // Ensure this matches the type you're passing
  className?: string; // Optional if you want to make it non-required
  onSelectCountry: (country: string) => void;
  selectedCountries?: {
    name: string;
  }[];
  disabled: boolean;
}

const ComboBoxCountry = ({
  value,
  onSelectCountry,
  selectedCountries,
  disabled,
}: Props) => {
  const [open, setOpen] = React.useState(false);
  const [countries, setCountries] = React.useState<
    { label: string; value: string }[]
  >([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch countries from the REST API
  React.useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch(
          import.meta.env.VITE_ADMIN_API_BASE_URL + "/api/webhook/country"
        );
        if (!response.ok) {
          throw new Error("Failed to fetch countries");
        }
        const data = await response.json();
        const mappedCountries = data
          .map((country: any) => ({
            label: country.name.trim(),
            value: country.code.trim(), // Use unique country code as value
          }))
          .sort((a: any, b: any) => a.label.localeCompare(b.label));
        setCountries(mappedCountries);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  const isCountrySelected = (countryName: string) => {
    if (selectedCountries) {
      return selectedCountries.some((country) => country.name === countryName);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value
            ? countries.find((country) => country.label === value)?.label
            : "Select country..."}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Command className="w-full">
          <CommandInput placeholder="Search country..." className="h-9" />
          <CommandList>
            {loading && <CommandEmpty>Loading countries...</CommandEmpty>}
            {error && <CommandEmpty>Error: {error}</CommandEmpty>}
            {!loading && !error && (
              <CommandGroup>
                {countries.map((country) => (
                  <CommandItem
                    key={country.label}
                    value={country.label}
                    onSelect={() => {
                      onSelectCountry(country.label);
                      setOpen(false);
                    }}
                  >
                    {country.label}
                    <CheckIcon
                      className={cn(
                        "ml-auto h-4 w-4",
                        isCountrySelected(country.label) ||
                          country.label == value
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

export default ComboBoxCountry;
