"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { SearchX } from "lucide-react";

import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { ClientAdvanceSearch } from "@/models/adminModels/IClientAdvanceSearch";

export type AdvanceSearchFormValues = z.infer<typeof searchSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSearch: (query: AdvanceSearchFormValues) => void;
  currentSearchFieldValues: ClientAdvanceSearch;
};
const SHEET_SIDES = ["top"] as const;

const searchSchema = z.object({
  searchCompanyName: z.string().optional(),
  searchCountry: z.string().optional(),
  searchLocation: z.string().optional(),
  searchNoOfEmployees: z.string().optional(),
  searchIndustry: z.string().optional(),
  searchCompanyEmail: z.string().optional(),
  searchPhoneNumber: z.string().optional(),
  searchLandline: z.string().optional(),
  verifiedDateFrom: z.string().optional(),
  verifiedDateTo: z.string().optional(),
  dateRegisteredFrom: z.string().optional(),
  dateRegisteredTo: z.string().optional(),
});

type SheetSide = (typeof SHEET_SIDES)[number];

export function AdvanceSearchSheet({ isOpen, onOpenChange, onSearch }: Props) {
  const [verifiedDate, setVerifiedDate] = useState<Date | undefined>(undefined);

  const form = useForm<AdvanceSearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      searchCompanyName: undefined,
      searchCountry: undefined,
      searchLocation: undefined,
      searchNoOfEmployees: undefined,
      searchIndustry: undefined,
      searchCompanyEmail: undefined,
      searchPhoneNumber: undefined,
      searchLandline: undefined,
      verifiedDateFrom: undefined,
      verifiedDateTo: undefined,
      dateRegisteredFrom: undefined,
      dateRegisteredTo: undefined,
    },
  });

  const onSubmit = (data: AdvanceSearchFormValues) => {
    console.log(data);
    onSearch(data);
  };
  const handleResetForm = (data: AdvanceSearchFormValues) => {
    form.reset({
      searchCompanyName: "",
      searchCountry: "",
      searchLocation: "",
      searchNoOfEmployees: "",
      searchIndustry: "",
      searchCompanyEmail: "",
      searchPhoneNumber: "",
      searchLandline: "",
      verifiedDateFrom: "",
      verifiedDateTo: "",
      dateRegisteredFrom: "",
      dateRegisteredTo: "",
    });
    onSearch(data);
  };

  return (
    <div className="grid grid-cols-2 gap-2 bg-black">
      {SHEET_SIDES.map((side) => (
        <Sheet key={side} open={isOpen} onOpenChange={onOpenChange}>
          <SheetTrigger asChild></SheetTrigger>
          <SheetContent
            side={side}
            className="w-[700px] sm:w-[1080px] flex flex-col justify-center mx-auto my-auto rounded-lg shadow-lg"
          >
            <SheetHeader>
              <SheetTitle>Advance Search</SheetTitle>
              <SheetDescription>
                Advance search for hiring companies
              </SheetDescription>
            </SheetHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex gap-4 mb-10">
                  {/* Column 1 */}
                  <div className="flex-1 space-y-4">
                    <FormField
                      control={form.control}
                      name="dateRegisteredFrom"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3 text-nowrap">
                              Date Registered From
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                placeholder="Enter Registered Date From"
                                {...field}
                                className="w-max"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchCompanyName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Company Name
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter Company Name"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchCountry"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Country</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter Country"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchLocation"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Location</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter Location"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchNoOfEmployees"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              No. Of Employees
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter No. Of Employees"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="verifiedDateFrom"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Verified Date From
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                placeholder="Enter Verified Date From"
                                {...field}
                                className="w-max"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Column 2 */}
                  <div className="flex-1 space-y-4">
                    <FormField
                      control={form.control}
                      name="dateRegisteredTo"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Date Registered To
                            </FormLabel>
                            <FormControl>
                              <Input type="date" {...field} className="w-max" />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchIndustry"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Industry</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter Industry"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchCompanyEmail"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Company Email Address
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter company email address"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchPhoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Mobile Number
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter mobile number"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchLandline"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Landline</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter landline"
                                {...field}
                                className="flex-1"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="verifiedDateTo"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Verified Date To
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                placeholder="Enter Verified Date To"
                                {...field}
                                className="w-max"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                <SheetFooter>
                  <SheetClose asChild>
                    <Button
                      type="button"
                      onClick={handleResetForm}
                      className="hover:text-foreground bg-destructive"
                    >
                      {" "}
                      <SearchX /> Clear Search
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button type="submit" className="hover:text-foreground">
                      {" "}
                      <MagnifyingGlassIcon /> Apply Search
                    </Button>
                  </SheetClose>
                </SheetFooter>
              </form>
            </Form>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}
