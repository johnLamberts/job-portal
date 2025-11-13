import ComboBoxCountry from "@/client/shared/ComboBoxCountry";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { getCompanyProfile } from "@/services/client/ClientProfile/clientProfileService";
import { _clientUploadedDocumentService } from "@/services/client/UploadedDocument/UploadedDocumentService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PocketIcon } from "lucide-react";
import { useEffect } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ["application/pdf"];

type Props = { isOpen: boolean; onOpenChange: (val: boolean) => void };

const UploadMultipleDocumentDialog = ({ isOpen, onOpenChange }: Props) => {
  const {
    data: companyDetails,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => getCompanyProfile(),
    queryKey: ["companyProfile", isOpen],
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (companyDetails) {
      companyFilesRegistrationForm.reset({
        selectedCountry: companyDetails.country,
        companyType: companyDetails.companyType,
      });
    }
  }, [companyDetails]);

  const CompanyFilesRegistrationFormSchema = z
    .object({
      selectedCountry: z.string({ message: "Please select your country" }),
      companyType: z.string().readonly(),
      tinFilePath: z.any(),
      // .refine(
      //   ({ file, context }) => {
      //     const selectedCountry = context.parent?.selectedCountry;
      //     if (selectedCountry.toLowerCase() === "philippines") {
      //       return (
      //         file instanceof File &&
      //         file.size <= MAX_FILE_SIZE &&
      //         ALLOWED_FILE_TYPES.includes(file.type)
      //       );
      //     }
      //     return true;
      //   },
      //   {
      //     message:
      //       "TIN file must be a PDF and not exceed 5MB when the selected country is Philippines.",
      //   }
      // )
      businessPermitFilePath: z.any(),
      // .refine(
      //   ({ file, context }) => {
      //     const selectedCountry = context.parent?.selectedCountry;
      //     if (selectedCountry.toLowerCase() === "philippines") {
      //       return (
      //         file instanceof File &&
      //         file.size <= MAX_FILE_SIZE &&
      //         ALLOWED_FILE_TYPES.includes(file.type)
      //       );
      //     }
      //     return true;
      //   },
      //   {
      //     message:
      //       "Business Permit file must be a PDF and not exceed 5MB when the selected country is Philippines.",
      //   }
      // )

      poeaFilePath: z.any(),
      // .refine(
      //   ({ file, context }) => {
      //     const selectedCountry = context.parent?.selectedCountry;
      //     if (selectedCountry.toLowerCase() === "recruitment firm") {
      //       return (
      //         file instanceof File &&
      //         file.size <= MAX_FILE_SIZE &&
      //         ALLOWED_FILE_TYPES.includes(file.type)
      //       );
      //     }
      //     return true;
      //   },
      //   {
      //     message:
      //       "POEA/DOLE file must be a PDF and not exceed 5MB for recruitment firms.",
      //   }
      // ),
    })
    .superRefine((data, ctx) => {
      const {
        companyType,
        selectedCountry,
        tinFilePath,
        businessPermitFilePath,
        poeaFilePath,
      } = data;

      if (selectedCountry.toLocaleLowerCase() == "philippines") {
        // Helper function
        const validateFile = (
          file: any,
          fieldPath: string,
          fieldName: string
        ) => {
          if (!(file instanceof File)) {
            ctx.addIssue({
              code: "custom",
              path: [fieldPath],
              message: `${fieldName} is required`,
            });
            return;
          }

          if (file.size > MAX_FILE_SIZE) {
            ctx.addIssue({
              code: "custom",
              path: [fieldPath],
              message: `${fieldName} must not exceed 5MB`,
            });
          }

          if (!ALLOWED_FILE_TYPES.includes(file.type)) {
            ctx.addIssue({
              code: "custom",
              path: [fieldPath],
              message: `${fieldName} must be a PDF file.`,
            });
          }
        };

        if (selectedCountry.toLocaleLowerCase() === "philippines") {
          validateFile(tinFilePath, "tinFilePath", "TIN file");
          validateFile(
            businessPermitFilePath,
            "businessPermitFilePath",
            "Business Permit"
          );
        }

        // Validate POEA/DOLE File (required for recruitment firms)
        if (companyType.toLocaleLowerCase() === "recruitment firm") {
          validateFile(poeaFilePath, "poeaFilePath", "POEA/DOLE");
        }
      }
    });

  type CompanyFilesRegistrationFormType = z.infer<
    typeof CompanyFilesRegistrationFormSchema
  >;

  const companyFilesRegistrationForm =
    useForm<CompanyFilesRegistrationFormType>({
      resolver: zodResolver(CompanyFilesRegistrationFormSchema),
      defaultValues: {
        selectedCountry: undefined,
        tinFilePath: undefined,
        businessPermitFilePath: undefined,
        poeaFilePath: undefined,
      },
    });

  const onSubmitFiles = (data: CompanyFilesRegistrationFormType) => {
    toast.success("Ready to implement");
    if (companyDetails) {
      const formData = new FormData();

      formData.append(
        "country",
        companyFilesRegistrationForm.getValues("selectedCountry")
      );
      formData.append(
        "uploadedBusinessPermitFile",
        data.businessPermitFilePath
      );
      formData.append("uploadedTinFile", data.tinFilePath);
      formData.append("uploadedPoeaFile", data.poeaFilePath);

      submitDocumentsMutation.mutate(formData);
    }
  };

  console.error(companyFilesRegistrationForm.formState.errors);

  const queryClient = useQueryClient();
  const submitDocumentsMutation = useMutation({
    mutationFn:
      _clientUploadedDocumentService.uploadMultipleDocumentsForVerification,
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({
        queryKey: ["companyProfile", "verificationStatus"],
      });

      queryClient.refetchQueries({
        queryKey: ["companyProfile", "verificationStatus"],
      });

      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(`Update failed. Error: ${error.message}`);
    },
  });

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

        <div>
          <DialogDescription className="text-center font-medium italic text-muted-foreground text-sm mb-4">
            Employers based in the Philippines are required to submit the
            necessary documents for verification. For employers from other
            countries, we will contact you directly to complete the verification
            process.
          </DialogDescription>
          <div>
            {" "}
            <div className="mb-4">
              <div className="pr-6">
                <div className="mb-1">
                  <Label>Please specify your country</Label>
                </div>
                <ComboBoxCountry
                  onSelectCountry={(selectedCountry) =>
                    companyFilesRegistrationForm.setValue(
                      "selectedCountry",
                      selectedCountry
                    )
                  }
                  value={companyFilesRegistrationForm.watch("selectedCountry")}
                  className="border-input text-foreground"
                  selectedCountries={[]}
                  disabled={false}
                />
              </div>
            </div>
            <section className="grid grid-cols-2"></section>
            <FormProvider {...companyFilesRegistrationForm}>
              <form
                onSubmit={companyFilesRegistrationForm.handleSubmit(
                  onSubmitFiles
                )}
                className="px-2 pr-6"
              >
                {companyFilesRegistrationForm.watch("selectedCountry") ===
                "Philippines" ? (
                  <div>
                    <div className="flex flex-col gap-2">
                      <div className="">
                        <Controller
                          name="tinFilePath"
                          control={companyFilesRegistrationForm.control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Tax Identification Number &#40;TIN&#41;{" "}
                                <span className="italic text-sm text-muted-foreground">
                                  (.pdf format)
                                </span>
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
                                </div>
                              </FormControl>
                              <FormMessage>
                                {
                                  companyFilesRegistrationForm.formState.errors
                                    .tinFilePath?.message as string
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
                              <span className="italic text-sm text-muted-foreground">
                                (.pdf format)
                              </span>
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
                              </div>
                            </FormControl>
                            <FormMessage>
                              {
                                companyFilesRegistrationForm.formState.errors
                                  .businessPermitFilePath?.message as string
                              }
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <Separator className="my-6 " />

                    {companyDetails &&
                      companyDetails.companyType == "Recruitment Firm" && (
                        <div className="mb-4">
                          <Controller
                            name="poeaFilePath"
                            control={companyFilesRegistrationForm.control}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>
                                  POEA/DOLE &#40;Tax&#41;{" "}
                                  <span className="italic text-sm text-muted-foreground">
                                    (.pdf format)
                                  </span>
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
                                  </div>
                                </FormControl>
                                <FormMessage>
                                  {
                                    companyFilesRegistrationForm.formState
                                      .errors.poeaFilePath?.message as string
                                  }
                                </FormMessage>
                              </FormItem>
                            )}
                          />
                        </div>
                      )}
                  </div>
                ) : (
                  <>
                    <div className="text-center">
                      {companyFilesRegistrationForm.watch("selectedCountry") !==
                      "" ? (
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
                <div className="w-full flex justify-end items-center mt-5 pr-6">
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
                    <Button
                      type="submit"
                      disabled={submitDocumentsMutation.isPending}
                    >
                      {submitDocumentsMutation.isPending ? (
                        <div className="flex items-center gap-x-2">
                          Saving...{" "}
                          <Spinner
                            className="text-white"
                            show={submitDocumentsMutation.isPending}
                          />
                        </div>
                      ) : (
                        "Save"
                      )}
                    </Button>
                  </div>
                </div>
              </form>
            </FormProvider>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UploadMultipleDocumentDialog;
