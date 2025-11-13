import ComboBoxIndustry from "@/applicants/shared/ComboBox/ComboBoxIndustry";
import { ComboBoxPhoneCode } from "@/applicants/shared/ComboBox/ComboBoxPhoneCode";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ICreateUpdateContactDetailRequest } from "@/models/clientModels/IClientProfile";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { zodResolver } from "@hookform/resolvers/zod";
import { DialogTitle } from "@radix-ui/react-dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building, Mail, MapPin, Phone, PhoneCall, Users } from "lucide-react";

import { useEffect } from "react";

import { Controller, FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { Spinner } from "@/components/ui/spinner";

type Props = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
};

const ContactFormSchema = z.object({
  companyForeignName: z
    .string({ message: "Please enter company foreign name" })
    .min(1, "Please enter company foreign name"),
  companyAddress: z
    .string({ message: "Please enter the company address" })
    .min(1, "Please enter the company address"),
  companyForeignAddress: z
    .string({ message: "Please enter company foreign address" })
    .min(1, "Please enter company foreign address"),
  companyIndustry: z
    .string({
      message: "Please select the company's industry",
    })
    .min(1, "Please select the company's industry"),
  companySize: z
    .string({ message: "Please select the company's size" })
    .min(1, "Please enter the company's industry"),

  companyEmail: z
    .string({ message: "Invalid email" })
    .email({ message: "Please enter a valid email" }),

  companyPhoneNumber: z.object({
    countryCode: z
      .string({ required_error: "Enter Country Code" })
      .regex(/^\+\d{1,3}$/, "Invalid country code format (e.g., +1, +44)"),
    phoneNumber: z
      .string()
      .regex(/^\d{7,15}$/, "Invalid phone number format (7-15 digits)"),
  }),
  companyLandline: z
    .string()
    .regex(
      /^\+?\d{1,4}?[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}$/,
      "Invalid landline format"
    ),
});

type ContactFormType = z.infer<typeof ContactFormSchema>;

const ContactDetailsDialogModal = ({ isOpen, onOpenChange }: Props) => {
  const form = useForm<ContactFormType>({
    resolver: zodResolver(ContactFormSchema),
    defaultValues: {
      companyForeignName: undefined,
      companyAddress: undefined,
      companyForeignAddress: undefined,
      companyIndustry: undefined,
      companyEmail: undefined,
      companySize: undefined,
      companyPhoneNumber: undefined,
      companyLandline: undefined,
    },
  });

  const { control } = form;

  const {
    data: companyContactDetails,
    isLoading,
    error,
  } = useQuery({
    queryFn: _clientProfileService.getCompanyDetails,
    queryKey: ["companyContactDetail"],
    enabled: isOpen,
  });

  useEffect(() => {
    if (companyContactDetails) {
      console.log("Company Details", companyContactDetails);
      form.reset({
        companyForeignName: companyContactDetails.companyForeignName,
        companyAddress: companyContactDetails.companyAddress,
        companyForeignAddress: companyContactDetails.companyForeignAddress,
        companyIndustry: companyContactDetails.industry,
        companySize: companyContactDetails.companySize,
        companyEmail: companyContactDetails.companyEmail,
        companyPhoneNumber: {
          countryCode: companyContactDetails.companyPhoneNumber.countryCode,
          phoneNumber: companyContactDetails.companyPhoneNumber.phoneNumber,
        },
        companyLandline: companyContactDetails.landline,
      });
    }
  }, [companyContactDetails]);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: _clientProfileService.updateCompanyDetails,
    onSuccess: (response) => {
      toast.success("Profile Updated");
      queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });

      queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });

      onOpenChange(false);
    },
  });

  const handleFormSubmit = (formData: ContactFormType) => {
    const updatedContactDetails: ICreateUpdateContactDetailRequest = {
      companyForeignName: formData.companyForeignName,
      companyAddress: formData.companyAddress,
      companyForeignAddress: formData.companyForeignAddress,
      industry: formData.companyIndustry,
      companySize: formData.companySize,
      companyPhoneNumber: {
        countryCode: formData.companyPhoneNumber.countryCode,
        phoneNumber: formData.companyPhoneNumber.phoneNumber,
      },
      landline: formData.companyLandline,
    };

    mutation.mutate(updatedContactDetails);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium">
            Update Contact Information
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)}>
            <div className="flex flex-col gap-y-7">
              <div className="space-y-3">
                <h3 className="font-medium text-muted-foreground">
                  Company Information
                </h3>
                <div className="grid gap-5">
                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <Building className="w-5" />
                      <Label>Company Foreign Name</Label>
                    </div>

                    <Controller
                      name="companyForeignName"
                      control={control}
                      render={({ field }) => <Input {...field} />}
                    />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.companyForeignName?.message}
                    </p>
                  </div>
                </div>

                <div className="grid gap-5">
                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <MapPin className="w-5" />
                      <Label>Company Address</Label>
                    </div>

                    <Controller
                      name="companyAddress"
                      control={control}
                      render={({ field }) => <Input {...field} />}
                    />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.companyAddress?.message}
                    </p>
                  </div>
                </div>
                <div className="grid gap-5">
                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <MapPin className="w-5" />
                      <Label>Company Foreign Address</Label>
                    </div>

                    <Controller
                      name="companyForeignAddress"
                      control={control}
                      render={({ field }) => <Input {...field} />}
                    />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.companyForeignAddress?.message}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className=" flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <Building className="w-5" />
                      <Label>Company Industry</Label>
                    </div>

                    <div className="w-full">
                      <Controller
                        name="companyIndustry"
                        control={control}
                        render={({ field }) => (
                          <ComboBoxIndustry
                            placeholderVal={"(e.g) Information Technology"}
                            value={field.value}
                            onSelectIndustry={(val: string) => {
                              field.onChange(val);
                            }}
                          />
                        )}
                      />
                    </div>

                    <p className="text-destructive text-sm">
                      {form.formState.errors.companyIndustry?.message}
                    </p>
                  </div>

                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <Users className="w-5" />
                      <Label>Company Size</Label>
                    </div>

                    <Controller
                      name="companySize"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select no. of employees here..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10-below">10 below</SelectItem>
                            <SelectItem value="50-below">50 below</SelectItem>
                            <SelectItem value="100-below">100 below</SelectItem>
                            <SelectItem value="500-below">500 below</SelectItem>
                            <SelectItem value="1000-below">
                              1000 below
                            </SelectItem>
                            <SelectItem value="1000-above">
                              1000 above
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.companySize?.message}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-muted-foreground">
                  Contact Details
                </h3>

                <div className="grid gap-5">
                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <Mail className="w-5" />
                      <Label>Email Address</Label>
                    </div>

                    <Controller
                      name="companyEmail"
                      control={control}
                      render={({ field }) => (
                        <Input type="email" {...field} readOnly />
                      )}
                    />
                    <p className="text-destructive text-sm">
                      {form.formState.errors.companyEmail?.message}
                    </p>
                  </div>

                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <Phone className="w-5" />
                      <Label>Company Phone Number</Label>
                    </div>

                    <div className="grid grid-cols-phone-field-grid gap-3 items-start">
                      <Controller
                        name={`companyPhoneNumber.countryCode`}
                        render={({ field }) => {
                          return (
                            <div>
                              <ComboBoxPhoneCode
                                value={field.value}
                                onSelectCode={(value) => field.onChange(value)}
                              />
                              <p className="text-destructive text-sm">
                                {
                                  form.formState.errors.companyPhoneNumber
                                    ?.countryCode?.message
                                }
                              </p>
                            </div>
                          );
                        }}
                      />

                      <div>
                        <Input
                          placeholder="Phone No."
                          {...form.register(`companyPhoneNumber.phoneNumber`)}
                        />
                        <p className="text-destructive text-sm">
                          {
                            form.formState.errors.companyPhoneNumber
                              ?.phoneNumber?.message
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-y-1">
                    <div className="flex items-center gap-x-1">
                      <PhoneCall className="w-5" />
                      <Label>Landline</Label>
                    </div>

                    <div>
                      <Controller
                        name={`companyLandline`}
                        render={({ field }) => {
                          return (
                            <div>
                              <Input
                                placeholder="e.g., 02-123-4567 or +63281234567"
                                {...field}
                              />
                              <p className="text-destructive text-sm">
                                {form.formState.errors.companyLandline?.message}
                              </p>
                            </div>
                          );
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="submit"
                  disabled={!form.formState.isDirty || mutation.isPending}
                >
                  {mutation.isPending ? "Saving..." : "Save"}{" "}
                  <Spinner className="text-white" show={mutation.isPending} />
                </Button>
              </DialogFooter>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default ContactDetailsDialogModal;
