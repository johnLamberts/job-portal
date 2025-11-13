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

import { Fragment, useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getCountries } from "@/services/common/CommonServices";
import { useInView } from "react-intersection-observer";
import { Skeleton } from "@mui/material";

interface Props {
  onSelectCountry: (country: string) => void;
  selectedCountries: {
    name: string;
  }[];
}
const ComboBoxPreferredCountries = ({
  onSelectCountry,
  selectedCountries,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [countrySearch, setCountrSearch] = useState<string>("");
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
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, inView]);

  const isCountrySelected = (countryName: string) => {
    const selectedCountry = selectedCountries.find(
      (country) => country.name === countryName,
    );

    if (selectedCountry === undefined) {
      return false;
    }

    return true;
  };
  return (
    <Popover
      open={open}
      onOpenChange={(val) => {
        if (val) setCountrSearch("");

        setOpen(val);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="text-muted-foreground border-input justify-between"
        >
          {selectedCountries.length > 0
            ? "Click to add more countries..."
            : "Select to add your preferred countries..."}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command className="w-full" shouldFilter={true}>
          <CommandInput
            placeholder="Search country..."
            className="h-9"
            value={countrySearch}
            onValueChange={setCountrSearch}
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
                          if (!isCountrySelected(country.name)) {
                            onSelectCountry(country.name);
                            setOpen(false);
                          }
                        }}
                      >
                        {country.name}
                        <CheckIcon
                          className={cn(
                            "ml-auto h-4 w-4",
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

export default ComboBoxPreferredCountries;
