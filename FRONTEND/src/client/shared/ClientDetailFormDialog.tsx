import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { PocketIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getCompanyProfile,
  registerCompanyProfile,
} from "@/services/client/ClientProfile/clientProfileService";
import { toast } from "sonner";
import "react-toastify/dist/ReactToastify.css";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import ComboBoxCountry from "@/client/shared/ComboBoxCountry";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";
import { Separator } from "@/components/ui/separator";
import { ICreateCompanyProfile } from "@/models/clientModels/Client";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const CompanyProfileRegisterFormSchema = z.object({
  companyName: z.string().min(1, "Please enter company name"),
  companyType: z.string().min(1, "Please specify the company type"),
  industry: z.string().min(1, "Please select industry"),
  country: z.string().min(1, "Please select country"),
  companyEmail: z.string().email("Please enter a valid email"),
  logoFilePath: z.instanceof(File).optional(),
  companyDetails: z.string().optional(),
  companySize: z.string().min(1, "Please select the company size"),
  companyAddress: z.string().min(1, "Please enter the company address"),
  landline: z.string().min(1, "Please enter the company landline number"),
  companyWebsite: z.string().optional(),
});

const ClientDetailFormDialog: React.FC<Props> = ({ isOpen, onOpenChange }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: companyDetails,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => getCompanyProfile(),
    queryKey: ["companyProfile", isOpen],
    refetchOnWindowFocus: false,
  });

  // Executes when company details is retrieved
  useEffect(() => {
    if (companyDetails) {
      // showCompanyDetails.mutate(companyEmail);

      companyDetailsForm.reset({
        companyName: companyDetails.companyName || undefined,
        companyType: companyDetails.companyType || undefined,
        industry: companyDetails.industry || undefined,
        country: companyDetails.country || undefined,
        companyEmail: companyDetails.companyEmail || undefined,
        companyDetails: companyDetails.companyDetails || undefined,
        companySize: companyDetails.companySize || undefined,
        companyAddress: companyDetails.companyAddress || undefined,
        landline: companyDetails.landline || undefined,
        companyWebsite: companyDetails.companyWebsite || undefined,
        logoFilePath: companyDetails.logoFilePath || undefined,
      });
    }
  }, [companyDetails]);

  const mutation = useMutation({
    mutationFn: registerCompanyProfile,
    onSuccess: () => {
      toast.success("Company details added successfully!");
    },
    onError: (error) => {
      toast.error(`Update failed. Error: ${error.message}`);
    },
  });

  type RegistrationFormValues = z.infer<
    typeof CompanyProfileRegisterFormSchema
  >;

  const companyDetailsForm = useForm<RegistrationFormValues>({
    resolver: zodResolver(CompanyProfileRegisterFormSchema),
    defaultValues: {
      companyName: "",
      companyType: "",
      industry: "",
      country: "",
      companyEmail: "",
      logoFilePath: undefined,
      companyDetails: "",
      companySize: "",
      companyAddress: "",
      landline: "",
      companyWebsite: "",
    },
  });

  const handleFileChange = (file: File | undefined) => {
    companyDetailsForm.setValue("logoFilePath", file);
  };

  const onSubmitCompanyDetails = (data: RegistrationFormValues) => {
    setCurrentPage((currPage) => currPage + 1);
    // onOpenChange(false);

    // mutation.mutate(data);
  };

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_FILE_TYPES = ["application/pdf"];

  const CompanyFilesRegistrationFormSchema = z.object({
    tinFilePath: z.any().refine(
      (file) => {
        if (
          companyDetailsForm.getValues("country").toLowerCase() ===
          "philippines"
        ) {
          return (
            file instanceof File &&
            file.size <= MAX_FILE_SIZE &&
            ALLOWED_FILE_TYPES.includes(file.type)
          );
        }
        return true;
      },
      {
        message:
          "TIN file must be a PDF and not exceed 5MB when the selected country is Philippines.",
      }
    ),

    businessPermitFilePath: z.any().refine(
      (file) => {
        if (
          companyDetailsForm.getValues("country").toLowerCase() ===
          "philippines"
        ) {
          return (
            file instanceof File &&
            file.size <= MAX_FILE_SIZE &&
            ALLOWED_FILE_TYPES.includes(file.type)
          );
        }
        return true;
      },
      {
        message:
          "Business Permit file must be a PDF and not exceed 5MB when the selected country is Philippines.",
      }
    ),

    poeaFilePath: z.any().refine(
      (file) => {
        if (companyDetails.companyType.toLowerCase() === "recruitment firm") {
          return (
            file instanceof File &&
            file.size <= MAX_FILE_SIZE &&
            ALLOWED_FILE_TYPES.includes(file.type)
          );
        }
        return true;
      },
      {
        message:
          "POEA/DOLE file must be a PDF and not exceed 5MB for recruitment firms.",
      }
    ),
  });

  const submitCompanyDetailsAndFilesMutation = useMutation({
    mutationFn: registerCompanyProfile,
    onSuccess: () => {
      toast.success("Company details added successfully!");
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(`Update failed. Error: ${error.message}`);
    },
  });
  type CompanyFilesRegistrationFormType = z.infer<
    typeof CompanyFilesRegistrationFormSchema
  >;

  const companyFilesRegistrationForm =
    useForm<CompanyFilesRegistrationFormType>({
      resolver: zodResolver(CompanyFilesRegistrationFormSchema),
      defaultValues: {
        tinFilePath: undefined,
        businessPermitFilePath: undefined,
        poeaFilePath: undefined,
      },
    });

  console.error(companyFilesRegistrationForm.formState.errors);

  const onSubmitFiles = (data: CompanyFilesRegistrationFormType) => {
    toast.success("Ready to implement");
    const clientDetails: ICreateCompanyProfile = {
      companyName: companyDetailsForm.getValues("companyName"),
      industry: companyDetailsForm.getValues("industry"),
      companyType: companyDetailsForm.getValues("companyType"),
      country: companyDetailsForm.getValues("country"),
      companyEmail: companyDetailsForm.getValues("companyEmail"),
      uploadedLogoFile: companyDetailsForm.getValues("logoFilePath"),
      uploadedBusinessPermitFile: data.businessPermitFilePath,
      uploadedTinFile: data.tinFilePath,
      uploadedPoeaFile: data.poeaFilePath,
      companyDetails: companyDetailsForm.getValues("companyDetails"),
      companySize: companyDetailsForm.getValues("companySize"),
      companyAddress: companyDetailsForm.getValues("companyAddress"),
      landline: companyDetailsForm.getValues("landline"),
      companyWebsite: companyDetailsForm.getValues("companyWebsite"),
    };

    submitCompanyDetailsAndFilesMutation.mutate(clientDetails);
  };

  const selectedCountry = companyDetailsForm.watch("country");

  const handleSelectedCountry = (country: string) => {
    companyDetailsForm.setValue("country", country);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl pr-0"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-3">
            <PocketIcon />
            Billingual Jobs{" "}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-3 pr-6">
          <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
            {currentPage === 1 ? "Company Profile Details" : "Verify Account"}
          </DialogTitle>
        </div>
        <ScrollArea className="max-h-[calc(100vh-200px)] " viewportRef={null}>
          {currentPage === 1 ? (
            <Form {...companyDetailsForm}>
              <form
                onSubmit={companyDetailsForm.handleSubmit(
                  onSubmitCompanyDetails
                )}
                className="px-2 pr-6"
              >
                <div className="grid mb-6 gap-4">
                  <div className="flex flex-col gap-2">
                    <FormField
                      name="companyName"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Name{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter company name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.companyName
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      control={companyDetailsForm.control}
                      name="industry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Industry{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>
                          <div>
                            <ComboBoxIndustry
                              onSelectedIndustry={(selectedIndustries) =>
                                field.onChange(selectedIndustries)
                              }
                              value={field.value}
                              className="border-input text-foreground"
                              selectedIndustries={[]}
                            />
                          </div>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.industry
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="country"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Country{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>
                          <div>
                            <ComboBoxCountry
                              onSelectCountry={(selectedCountry) => {
                                field.onChange(selectedCountry);
                                handleSelectedCountry(selectedCountry);
                              }}
                              value={field.value}
                              className="border-input text-foreground"
                              selectedCountries={[]}
                            />
                          </div>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.country
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-2">
                    <FormField
                      name="companyEmail"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Email{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Company Email"
                              {...field}
                              disabled
                            />
                          </FormControl>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.companyEmail
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="logoFilePath"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Logo (optional)
                            {/* <span className="text-red-600 font-semibold">
                              *
                            </span>{" "} */}
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files
                                  ? e.target.files[0]
                                  : undefined;
                                (file as any).fileType = "LOGO";
                                handleFileChange(file);
                              }}
                            />
                          </FormControl>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.logoFilePath
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="companyDetails"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Information/Description (optional)
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Summary"
                              {...field}
                              rows={7}
                            />
                          </FormControl>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.companyDetails
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="companySize"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            No. of Employees
                            <span className="text-red-600 font-semibold">
                              *
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Select
                              {...field}
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select no. of employees here..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="10-below">
                                  10 below
                                </SelectItem>
                                <SelectItem value="50-below">
                                  50 below
                                </SelectItem>
                                <SelectItem value="100-below">
                                  100 below
                                </SelectItem>
                                <SelectItem value="500-below">
                                  500 below
                                </SelectItem>
                                <SelectItem value="1000-below">
                                  1000 below
                                </SelectItem>
                                <SelectItem value="1000-above">
                                  1000 above
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.companySize
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="companyAddress"
                      control={companyDetailsForm.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Address{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter company address"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage>
                            {
                              companyDetailsForm.formState.errors.companyAddress
                                ?.message
                            }
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <FormField
                        name="landline"
                        control={companyDetailsForm.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Company Landline{" "}
                              <span className="text-red-600 font-semibold">
                                *
                              </span>{" "}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter company landline"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {
                                companyDetailsForm.formState.errors.landline
                                  ?.message
                              }
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-2">
                      <FormField
                        name="companyWebsite"
                        control={companyDetailsForm.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Company Website (optional)</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter company website"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {
                                companyDetailsForm.formState.errors
                                  .companyWebsite?.message
                              }
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                  <DialogFooter className="mt-5">
                    <Button type="submit">Next</Button>
                  </DialogFooter>
                </div>
              </form>
            </Form>
          ) : (
            <>
              <DialogDescription className="text-center font-medium italic text-muted-foreground text-sm mb-4">
                Employers based in the Philippines are required to submit the
                necessary documents for verification. For employers from other
                countries, we will contact you directly to complete the
                verification process.
              </DialogDescription>
              <div>
                {" "}
                <div className="mb-4">
                  <div className="pr-6">
                    <div className="mb-1">
                      <Label>Please specify your country</Label>
                    </div>
                    <ComboBoxCountry
                      onSelectCountry={handleSelectedCountry}
                      value={selectedCountry}
                      className="border-input text-foreground"
                      selectedCountries={[]}
                      disabled={false}
                    />
                  </div>
                </div>
                <section className="grid grid-cols-2"></section>
                <Form {...companyFilesRegistrationForm}>
                  <form
                    onSubmit={companyFilesRegistrationForm.handleSubmit(
                      onSubmitFiles
                    )}
                    className="px-2 pr-6"
                  >
                    {selectedCountry === "Philippines" ? (
                      <>
                        <div className="flex flex-col gap-2">
                          <div className="">
                            <Controller
                              name="tinFilePath"
                              control={companyFilesRegistrationForm.control}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    Tax Identification Number &#40;TIN&#41;{" "}
                                    <span className="text-red-600 font-semibold">
                                      *
                                    </span>{" "}
                                  </FormLabel>
                                  <FormControl>
                                    <div className="flex flex-col gap-y-1">
                                      <Input
                                        type="file"
                                        accept="application/pdf"
                                        onChange={(e) => {
                                          field.onChange(e.target.files![0]);
                                        }}
                                      />
                                      <p className="italic text-sm text-muted-foreground">
                                        (.pdf format)
                                      </p>
                                    </div>
                                  </FormControl>
                                  <FormMessage>
                                    {
                                      companyFilesRegistrationForm.formState
                                        .errors.tinFilePath?.message as string
                                    }
                                  </FormMessage>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                        <Separator className="my-6 " />
                        <div className="mb-4">
                          <Controller
                            name="businessPermitFilePath"
                            control={companyFilesRegistrationForm.control}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  Business Permit{" "}
                                  <span className="text-red-600 font-semibold">
                                    *
                                  </span>{" "}
                                </FormLabel>
                                <FormControl>
                                  <div className="flex flex-col gap-y-1">
                                    {" "}
                                    <Input
                                      type="file"
                                      accept="application/pdf"
                                      onChange={(e) => {
                                        field.onChange(e.target.files![0]);
                                      }}
                                    />
                                    <p className="italic text-sm text-muted-foreground">
                                      (.pdf format)
                                    </p>
                                  </div>
                                </FormControl>
                                <FormMessage>
                                  {
                                    companyFilesRegistrationForm.formState
                                      .errors.businessPermitFilePath
                                      ?.message as string
                                  }
                                </FormMessage>
                              </FormItem>
                            )}
                          />
                        </div>
                        <Separator className="my-6 " />

                        {companyDetails.companyType &&
                          companyDetails.companyType == "Recruitment Firm" && (
                            <div className="mb-4">
                              <Controller
                                name="poeaFilePath"
                                control={companyFilesRegistrationForm.control}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>
                                      POEA/DOLE &#40;Tax&#41;{" "}
                                      <span className="text-red-600 font-semibold">
                                        *
                                      </span>{" "}
                                    </FormLabel>
                                    <FormControl>
                                      <div className="flex flex-col gap-y-1">
                                        <Input
                                          type="file"
                                          accept="application/pdf"
                                          onChange={(e) => {
                                            field.onChange(e.target.files![0]);
                                          }}
                                        />
                                        <p className="italic text-sm text-muted-foreground">
                                          (.pdf format)
                                        </p>
                                      </div>
                                    </FormControl>
                                    <FormMessage>
                                      {
                                        companyFilesRegistrationForm.formState
                                          .errors.poeaFilePath
                                          ?.message as string
                                      }
                                    </FormMessage>
                                  </FormItem>
                                )}
                              />
                            </div>
                          )}
                      </>
                    ) : (
                      <>
                        <div className="text-center">
                          {selectedCountry !== "" ? (
                            <div className="h-[200px] flex justify-center items-center">
                              <DialogDescription className="italic">
                                We will be contacting you.
                              </DialogDescription>
                            </div>
                          ) : (
                            <></>
                          )}
                        </div>
                      </>
                    )}
                    <div className="w-full flex justify-between items-center mt-5 pr-6">
                      <Button
                        variant={"outline"}
                        onClick={() => setCurrentPage(1)}
                      >
                        Previous
                      </Button>
                      <div className="flex items-center gap-x-2">
                        <Button
                          variant="outline"
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenChange(false);
                          }}
                        >
                          Verify Later
                        </Button>
                        <Button type="submit">Save</Button>
                      </div>
                    </div>
                  </form>
                </Form>
              </div>
            </>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ClientDetailFormDialog;
