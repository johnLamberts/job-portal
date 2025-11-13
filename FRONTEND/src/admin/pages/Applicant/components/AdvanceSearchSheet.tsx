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
import { useForm } from "react-hook-form";
import { z } from "zod";
import { SearchX } from "lucide-react";

import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { IApplicantAdvanceSearch } from "@/models/adminModels/IApplicant";

export type AdvanceSearchFormValues = z.infer<typeof searchSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSearch: (query: AdvanceSearchFormValues) => void;
  currentSearchFieldValues: IApplicantAdvanceSearch;
};
const SHEET_SIDES = ["top"] as const;

const searchSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  middleName: z.string().optional(),
  foreignName: z.string().optional(),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().optional(),
  country: z.string().optional(),
  industry: z.string().optional(),
  license: z.number().optional(),
  skill: z.number().optional().array(),
  profCertificate: z.number().optional(),
  prefJob: z.number().optional(),
  gender: z.string().optional(),
  nationality: z.string().optional(),
  AgeFrom: z.number().optional(),
  AgeTo: z.number().optional(),
  CurrentLocation: z.string().optional(),
  LastLogin: z.string().optional(),
  languages: z.array(z.string()).optional(),
  MainCategory: z.string().optional(),
  Certificate: z.string().optional(),
  major: z.string().optional(),
  Course: z.string().optional(),
  MaritalStatus: z.string().optional(),
  jobExperience: z.string().optional(),
  EmploymentType: z.string().optional(),
  PrefLocation: z.string().optional(),
  CurrentCurrency: z.string().optional(),
  CurrentSalaryType: z.string().optional(),
  CurrentSalaryFrom: z.number().optional(),
  CurrentSalaryTo: z.number().optional(),
  ExpectedCurrency: z.string().optional(),
  ExpectedSalaryType: z.string().optional(),
  ExpectedSalaryFrom: z.number().optional(),
  ExpectedSalaryTo: z.number().optional(),
});

type SheetSide = (typeof SHEET_SIDES)[number];

export function AdvanceSearchSheet({ isOpen, onOpenChange, onSearch }: Props) {
  const form = useForm<AdvanceSearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      searchUserName: undefined,
      searchFirstName: undefined,
      searchLastName: undefined,
      searchMiddleName: undefined,
      searchNickName: undefined,
      searchForeignName: undefined,
      searchBirthdate: undefined,
      searchNationality: undefined,
      searchAddress: undefined,
      searchCountry: undefined,
      searchPhoneNumber: undefined,
    },
  });

  const onSubmit = (data: AdvanceSearchFormValues) => {
    console.log(data);
    onSearch(data);
  };
  const handleResetForm = (data: AdvanceSearchFormValues) => {
    form.reset({
      searchUserName: "",
      searchFirstName: "",
      searchLastName: "",
      searchMiddleName: "",
      searchNickName: "",
      searchForeignName: "",
      searchBirthdate: "",
      searchNationality: "",
      searchAddress: "",
      searchCountry: "",
      searchPhoneNumber: "",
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
              <SheetDescription>Advance search for applicant</SheetDescription>
            </SheetHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex gap-4 mb-10">
                  {/* Column 1 */}
                  <div className="flex-1 space-y-4">
                    <FormField
                      control={form.control}
                      name="searchUserName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3 text-nowrap">
                              Email
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="text"
                                placeholder="Enter email address"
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
                      name="searchFirstName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Firstname</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter firstname"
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
                      name="searchLastName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Lastname</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter lastname"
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
                      name="searchMiddleName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Middlename</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter middlename"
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
                      name="searchNickName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Nickname</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter nickname"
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
                      name="searchForeignName"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Foreign Name
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="text"
                                {...field}
                                className="w-max"
                                placeholder="Enter foreign name"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchBirthdate"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">
                              Date of Birth
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter date of birth"
                                {...field}
                                className="flex-1"
                                type="date"
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="searchNationality"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Nationality</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter nationality"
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
                      name="searchAddress"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center">
                            <FormLabel className="w-1/3">Address</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter address"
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
                            <FormLabel className="w-1/3">City</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter city"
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
                              Phone Number
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter phone number"
                                {...field}
                                className="flex-1"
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
