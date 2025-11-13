import { useState, Fragment, useEffect, useMemo } from "react";
import { CaretSortIcon } from "@radix-ui/react-icons";

import { Button } from "@/components/ui/button";
import { useInView } from "react-intersection-observer";
import { useMediaQuery } from "@mui/material";
import { ListFilter, Search } from "lucide-react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getCitiesByCountry,
  getCountries,
} from "@/services/common/CommonServices";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/provider/translation-provider";

interface Props {
  onSelectCountryCity: (selectedCountryCity: {
    countryName: string;
    cityName: string;
  }) => void;
  value?: {
    countryName: string;
    cityName: string;
  };
  className?: string;
  disable?: boolean;
}

function ComboBoxCountryCity({
  onSelectCountryCity,
  value,
  className,
  disable,
}: Props) {
  const { t } = useTranslation();
  const [countrySearch, setCountrySearch] = useState<string>("");
  const [citySearch, setCitySearch] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const { ref, inView } = useInView();
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);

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
  // fetch cities
  const { data: cities, isSuccess: citiesIsSuccess } = useQuery({
    queryFn: () => getCitiesByCountry(selectedCountry),
    queryKey: ["cities", selectedCountry],
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const filteredCities = useMemo(() => {
    if (citiesIsSuccess) {
      return cities.filter((c) =>
        c.name.toLowerCase().includes(citySearch.toLowerCase())
      );
    } else {
      return [];
    }
  }, [cities, citiesIsSuccess, citySearch]);

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, inView]);

  const isDesktop = useMediaQuery("(min-width: 768px)");
  return (
    <DropdownMenu
      // open={openDropdown}
      open={disable ? false : openDropdown}
      onOpenChange={(e) => {
        if (disable) return;
        if (e) {
          setCountrySearch("");
        }
        setOpenDropdown(e);
      }}
    >
      <DropdownMenuTrigger asChild className={cn(className)}>
        <Button
          disabled={disable}
          tabIndex={undefined}
          variant="outline"
          size={isDesktop ? "default" : "sm"}
          className=" justify-between w-full"
          onFocusCapture={(e) => {
            e.currentTarget.blur();
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {value ? (
            <p className="text-wrap text-sm mr-4">
              {`${value.cityName === "" ? "" : value.cityName + ","} ${
                value.countryName
              }`}
            </p>
          ) : (
            <>{t("jobOpenings.workLocation")}</>
          )}
          <CaretSortIcon className="hidden md:block ml-2 h-4 w-4 shrink-0 opacity-50" />
          <ListFilter className="block md:hidden ml-2 h-4 w-4 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        onFocus={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        onEscapeKeyDown={() => {
          setOpenDropdown(false);
        }}
      >
        <div
          className="flex items-center px-3"
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Search size={16} className="opacity-50" />
          <Input
            placeholder={`${t("jobOpenings.workLocation")}...`}
            value={countrySearch}
            onChange={(e) => {
              e.stopPropagation();
              e.preventDefault();
              setCountrySearch(e.target.value);
            }}
            className="border-none shadow-transparent focus-visible:outline-none focus-visible:ring-0"
          />
        </div>
        <DropdownMenuSeparator />
        <ScrollArea viewportRef={null}>
          <div className="max-h-56">
            {countriesIsSuccess && countries.pages.length !== 0 ? (
              countries.pages.map((page, index) => (
                <Fragment key={index}>
                  {page.items.map((country) => (
                    <DropdownMenuSub
                      open={country.name === selectedCountry}
                      key={country.code}
                    >
                      <DropdownMenuSubTrigger
                        onMouseEnter={(e) => {
                          setCitySearch("");
                          setSelectedCountry(country.name);
                        }}
                        onBlurCapture={(e) => {
                          e.target.setAttribute("data-state", "closed");
                        }}
                        className="hover:cursor-pointer"
                        onClick={() => {
                          onSelectCountryCity({
                            countryName: country.name,
                            cityName: "",
                          });
                          setOpenDropdown(false);
                        }}
                      >
                        {country.name}
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent
                        data-state="close"
                        onEscapeKeyDown={() => {
                          setOpenDropdown(false);
                        }}
                      >
                        <div
                          className="flex items-center px-3"
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <Search size={16} className="opacity-50" />
                          <Input
                            placeholder="Work Location..."
                            value={citySearch}
                            onChange={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              setCitySearch(e.target.value);
                            }}
                            className="border-none shadow-transparent focus-visible:outline-none focus-visible:ring-0"
                          />
                        </div>
                        <ScrollArea viewportRef={null}>
                          <div className="max-h-56">
                            {citiesIsSuccess && filteredCities.length > 0 ? (
                              filteredCities.map((city) => (
                                <DropdownMenuItem
                                  key={city.id}
                                  className="hover:cursor-pointer"
                                  onClick={() => {
                                    onSelectCountryCity({
                                      countryName: country.name,
                                      cityName: city.name,
                                    });
                                  }}
                                >
                                  {city.name}
                                </DropdownMenuItem>
                              ))
                            ) : (
                              <DropdownMenuItem disabled>
                                No cities found
                              </DropdownMenuItem>
                            )}
                          </div>
                        </ScrollArea>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  ))}
                </Fragment>
              ))
            ) : (
              <DropdownMenuItem disabled>No countries found</DropdownMenuItem>
            )}
            {hasNextPage && (
              <DropdownMenuItem ref={ref} className="p-0">
                <Skeleton className="w-full h-6 bg-slate-100 rounded-sm" />
              </DropdownMenuItem>
            )}
          </div>
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ComboBoxCountryCity;
