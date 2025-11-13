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
import { useMediaQuery } from "@mui/material";
import { ListFilter } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LegacyRef, useState } from "react";
import { getCitiesByCountry } from "@/services/common/CommonServices";

interface Props {
  country: string;
  value?: string;
  onSelectCity: (country: string) => void;
  selectedCities: {
    name: string;
  }[];
  triggerRef?: LegacyRef<HTMLButtonElement>;
}

const ComboBoxCity = ({
  country,
  value,
  onSelectCity,
  selectedCities,
  triggerRef,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [citySearch, setCitySearch] = useState<string>("");

  // fetch cities
  const { data: cities, isSuccess: citiesIsSuccess } = useQuery({
    queryFn: async () => getCitiesByCountry(country),
    queryKey: ["cities", country],
    staleTime: Infinity,
    enabled: !!country,
    refetchOnWindowFocus: false,
  });
  const isCitySelected = (cityName: string) => {
    const selectedCity = selectedCities.find((city) => city.name === cityName);

    if (selectedCity === undefined) {
      return false;
    }

    return true;
  };

  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          disabled={!!!country}
          ref={triggerRef}
          size={isDesktop ? "default" : "sm"}
          aria-expanded={open}
          className=" justify-between"
        >
          {!!!country
            ? "Select First a Country"
            : value
              ? value
              : `${isDesktop ? "Select city..." : "City"}`}
          <CaretSortIcon className="hidden md:block ml-2 h-4 w-4 shrink-0 opacity-50" />
          <ListFilter className="block md:hidden ml-2 h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command className="w-full" shouldFilter={true}>
          <CommandInput
            placeholder="Search city..."
            className="h-9"
            value={citySearch}
            onValueChange={setCitySearch}
          />
          <CommandList>
            <CommandEmpty>No city found.</CommandEmpty>
            <CommandGroup>
              {citiesIsSuccess &&
                cities.map((city, index) => (
                  <CommandItem
                    key={index}
                    value={city.name}
                    onSelect={() => {
                      onSelectCity(city.name);
                      setOpen(false);
                    }}
                  >
                    {city.name}
                    <CheckIcon
                      className={cn(
                        "ml-auto h-4 w-4",
                        city.name === value || isCitySelected(city.name)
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

export default ComboBoxCity;
