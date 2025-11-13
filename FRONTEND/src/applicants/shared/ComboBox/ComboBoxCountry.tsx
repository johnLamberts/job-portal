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
import { Skeleton, useMediaQuery } from "@mui/material";
import { ListFilter } from "lucide-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Fragment, LegacyRef, useEffect, useState } from "react";
import { getCountries } from "@/services/common/CommonServices";
import { useInView } from "react-intersection-observer";

interface Props {
  value?: string;
  onSelectCountry: (country: string) => void;
  selectedCountries: {
    name: string;
  }[];
  triggerRef?: LegacyRef<HTMLButtonElement>;
}

const ComboBoxCountry = ({
  value,
  onSelectCountry,
  selectedCountries,
  triggerRef,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [countrySearch, setCountrysearch] = useState<string>("");

  // fetch countries
  const {
    data: countries,
    isSuccess: countriesIsSuccess,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryFn: async ({ pageParam }) =>
      getCountries({
        pageCursor: pageParam,
        pageSize: 10,
        searchVal: countrySearch,
      }),
    queryKey: ["countries", countrySearch],
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextId,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
  const isCountrySelected = (countryName: string) => {
    const selectedCountry = selectedCountries.find(
      (country) => country.name === countryName,
    );

    if (selectedCountry === undefined) {
      return false;
    }

    return true;
  };

  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, inView]);

  const isDesktop = useMediaQuery("(min-width: 768px)");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          ref={triggerRef ?? null}
          role="combobox"
          size={isDesktop ? "default" : "sm"}
          aria-expanded={open}
          className=" justify-between"
        >
          {value ? value : `${isDesktop ? "Select country..." : "Country"}`}
          <CaretSortIcon className="hidden md:block ml-2 h-4 w-4 shrink-0 opacity-50" />
          <ListFilter className="block md:hidden ml-2 h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command className="w-full" shouldFilter={true}>
          <CommandInput
            placeholder="Search country..."
            className="h-9"
            value={countrySearch}
            onValueChange={setCountrysearch}
          />
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup>
              {countriesIsSuccess && countries.pages.length > 0 ? (
                countries.pages.map((page, index) => (
                  <Fragment key={index}>
                    {page.items.map((country) => (
                      <CommandItem
                        key={country.code}
                        value={country.name}
                        onSelect={(currentValue) => {
                          onSelectCountry(country.name);
                          setOpen(false);
                        }}
                      >
                        {country.name}
                        <CheckIcon
                          className={cn(
                            "ml-auto h-4 w-4",
                            country.name === value ||
                              isCountrySelected(country.name)
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    ))}
                  </Fragment>
                ))
              ) : (
                <CommandItem disabled>No countries Found</CommandItem>
              )}
              {hasNextPage && (
                <CommandItem ref={ref} className="p-0">
                  <Skeleton className="w-full h-6 bg-slate-100 rounded-sm" />
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxCountry;
