import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Form,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { IUpdateCustomizedPackage } from "@/models/adminModels/ICustomizedPackage";
import {
  getClients,
  getCustomizedPackageById,
  updateCustomizedPackage,
} from "@/services/admin/customizedpackage/customized-package-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import AlertCustomPackageDialog from "./AlertCustomPackageDialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { addMonths, format } from "date-fns";
const pesoSign = "\u20B1";
type UpdateCustomPackageDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customPackageId: number | null;
};
const updateFormSchema = z
  .object({
    jobAdCredits: z.coerce
      .number()
      .int()
      .gte(0, "Job Ad Credits must be greater than or equal to 0"),
    scoutEmailCredits: z.coerce
      .number()
      .int()
      .gte(0, "Scout Email Credits must be greater than or equal to 0"),
    bannerAdCredits: z.coerce
      .number()
      .int()
      .gte(0, "Banner Ad Credits must be greater than or equal to 0"),
    videoAdCredits: z.coerce
      .number()
      .int()
      .gte(0, "Video Ad Credits must be greater than or equal to 0"),
    packagePrice: z.coerce
      .number()
      .min(0, "Price must be greater than or equal to 0.")
      .refine((val) => Number.isFinite(val), {
        message: "Price must be a valid number.",
      })
      .refine(
        (val) => {
          const [intPart, decPart = ""] = val.toString().split(".");
          return intPart.length <= 8 && decPart.length <= 2;
        },
        {
          message:
            "Price must have up to 8 digits before and 2 digits after the decimal.",
        }
      ),

    vat: z.coerce
      .number()
      .min(0, "VAT must be greater than or equal to 0.")
      .refine((val) => Number.isFinite(val), {
        message: "VAT must be a valid number.",
      })
      .refine(
        (val) => {
          const [intPart, decPart = ""] = val.toString().split(".");
          return intPart.length <= 3 && decPart.length <= 2;
        },
        {
          message:
            "VAT must have up to 3 digits before and 2 digits after the decimal.",
        }
      ),
    packageValidityInMonths: z.string().min(1, "Validity is required!"),
    clientEmail: z.string().min(1, "Please select a client!"),
    amountWithVat: z.coerce.number().min(0, "Amount incl. VAT is required"),
    reflectToClient: z.boolean().default(false),
    startDate: z
      .string({ required_error: "Start date is required" })
      .nullable()
      .optional()
      .refine((val) => val == null || val.trim() !== "", {
        message: "Start date cannot be empty",
      }),

    startTime: z
      .string({ required_error: "Start time is required" })
      .nullable()
      .optional()
      .refine((val) => val == null || val.trim() !== "", {
        message: "Start time cannot be empty",
      }),

    endDate: z
      .string({ required_error: "End date is required" })
      .nullable()
      .optional()
      .refine((val) => val == null || val.trim() !== "", {
        message: "End date cannot be empty",
      }),

    endTime: z
      .string({ required_error: "End time is required" })
      .nullable()
      .optional()
      .refine((val) => val == null || val.trim() !== "", {
        message: "End time cannot be empty",
      }),
  })
  .refine((data) => (!data.reflectToClient ? !!data.startDate : true), {
    message: `Start Date is required when "To reflect it right away" is enabled.`,
    path: ["startDate"],
  })
  .refine((data) => (!data.reflectToClient ? !!data.startTime : true), {
    message: `Start Time is required when "To reflect it right away" is enabled.`,
    path: ["startTime"],
  })
  .refine(
    (data) => {
      if (data.startDate && data.startTime && data.endDate && data.endTime) {
        const start = new Date(`${data.startDate}T${data.startTime}`);
        const end = new Date(`${data.endDate}T${data.endTime}`);
        return start < end;
      }
      return true; // Skip validation if any part is missing
    },
    {
      message: "Start date and time must be before end date and time.",
      path: ["endDate"], // You can also set this to `["startDate"]` if preferred
    }
  );

const UpdateCustomPackageDialog = ({
  open,
  onOpenChange,
  customPackageId,
}: UpdateCustomPackageDialogProps) => {
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState<boolean>(false);
  const [isComboBoxOpen, setIsComboBoxOpen] = useState<boolean>(false);
  const [amountWithVat, setAmountWithVat] = useState<number>(0);
  const [isFreeTrial, setIsFreeTrial] = useState<boolean>(false);
  const [actionType, setActionType] = useState<string>("UPDATE");
  const [packagePrice, setPackagePrice] = useState<number>(0);
  const [vat, setVat] = useState<number>(0);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const {
    data: clientData,
    isLoading,
    error,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["PackagePriceMasterData"],
    queryFn: () => getClients(),
    staleTime: 5000,
  });
  const {
    data: customPackage,
    isLoading: isCustomPackageLoading,
    error: errorCustomPackage,
  } = useQuery({
    queryKey: ["customizedPackages", customPackageId],
    queryFn: () => getCustomizedPackageById(customPackageId),
    staleTime: 5000,
    enabled: !!customPackageId,
  });
  console.log("customPackage", customPackage);
  useEffect(() => {
    if (customPackage && !isCustomPackageLoading) {
      form.setValue("clientEmail", customPackage.clientEmail);
      form.setValue(
        "packageValidityInMonths",
        customPackage.packageValidityInMonths
      );
      form.setValue(
        "amountWithVat",
        parseFloat(customPackage.amountWithVat.toFixed(2)) || 0
      );
      // Reset only after setting values

      form.reset(customPackage);
    }
  }, [customPackage, isCustomPackageLoading]);
  const form = useForm<z.infer<typeof updateFormSchema>>({
    resolver: zodResolver(updateFormSchema),
    defaultValues: {
      jobAdCredits: 0,
      scoutEmailCredits: 0,
      bannerAdCredits: 0,
      videoAdCredits: 0,
      reflectToClient: false,
      startDate: customPackage?.startDate,
      startTime: customPackage?.startTime,
      endDate: customPackage?.endDate,
      endTime: customPackage?.endTime,
      vat: 0,
      packagePrice: 0,
      clientEmail: "",
      packageValidityInMonths: "",
      amountWithVat: 0,
    },
  });
  // console.log(form.watch());
  // 1. Handle form submission and trigger validation
  const handleFormSubmit = async () => {
    const result = await form.trigger();
    console.log("Form validation result:", result);
    if (!result) {
      //console.log("Validation failed:", form.formState.errors);

      return;
    }

    const values = form.getValues();
    await onSubmit(values);
  };

  // 2. Process the form submission and ask for confirmation
  // 2. Process the form submission and ask for confirmation
  const onSubmit = async (values: z.infer<typeof updateFormSchema>) => {
    if (!customPackage) return;

    // Compare form values with the original data
    const noChanges =
      customPackage.jobAdCredits === values.jobAdCredits &&
      customPackage.scoutEmailCredits === values.scoutEmailCredits &&
      customPackage.bannerAdCredits === values.bannerAdCredits &&
      customPackage.videoAdCredits === values.videoAdCredits &&
      customPackage.packagePrice ===
        parseFloat(values.packagePrice.toString()) &&
      customPackage.vat === parseFloat(values.vat.toString()) &&
      customPackage.amountWithVat ===
        parseFloat(values.amountWithVat.toString()) &&
      customPackage.packageValidityInMonths.toString() ===
        values.packageValidityInMonths.toString() &&
      customPackage.reflectToClient === values.reflectToClient &&
      (customPackage.startDate ?? "") === (values.startDate ?? "") &&
      (customPackage.startTime ?? "") === (values.startTime ?? "") &&
      (customPackage.endDate ?? "") === (values.endDate ?? "") &&
      (customPackage.endTime ?? "") === (values.endTime ?? "");

    if (noChanges) {
      toast.warning("No changes detected.");
      return;
    } else {
      const isConfirmed = await confirmSubmission();
      if (isConfirmed) {
        updateMutation.mutate(values);
      }
    }
  };

  // 3. Ask for confirmation before proceeding
  const confirmSubmission = () => {
    return new Promise<boolean>((resolve) => {
      setConfirmResolve(() => resolve);
      setIsAlertDialogOpen(true);
    });
  };

  // 4. Handle user confirmation response
  const handleConfirm = (confirmed: boolean) => {
    //console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setIsAlertDialogOpen(false);
  };
  useEffect(() => {
    const vatAmount = (packagePrice * vat) / 100;
    const total = packagePrice + vatAmount;
    setAmountWithVat(parseFloat(total.toFixed(2)));
    form.setValue("amountWithVat", total.toFixed(2)); // update form value
  }, [packagePrice, vat]);

  useEffect(() => {
    const months = Number(form.watch("packageValidityInMonths"));
    const start = form.watch("startDate");

    if (months && start) {
      const calculatedEndDate = addMonths(new Date(start), months);
      const formatted = format(calculatedEndDate, "yyyy-MM-dd");
      form.setValue("endDate", formatted);
    }
  }, [form.watch("packageValidityInMonths"), form.watch("startDate")]);

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "startTime" && value.startTime) {
        form.setValue("endTime", value.startTime);
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (
        value.vat == 0 &&
        value.packagePrice == "0" &&
        value.amountWithVat == 0 &&
        value.packageValidityInMonths == "1"
      ) {
        setIsFreeTrial(true);
      } else {
        setIsFreeTrial(false);
        console.log(value.vat);
        console.log(value.packagePrice);
        console.log(value.amountWithVat);
        console.log(value.packageValidityInMonths);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (data: IUpdateCustomizedPackage) =>
      updateCustomizedPackage(data, customPackageId),
    onMutate: () =>
      toast.loading("Updating custom package...", {
        id: "update-custom-package",
      }),
    onSuccess: (success: any) => {
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["customizedPackages"] });
      toast.dismiss("update-custom-package");
      toast.success(success.message);
      onOpenChange(false);
    },
    onError: (error: any) => {
      updateMutation.reset();
      toast.error(error.response?.data?.message);
      toast.dismiss("update-custom-package");

      //console.error("Error creating custom package:", error);
    },
  });
  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-full max-w-[90vw] sm:max-w-[70vw] md:max-w-[50vw] lg:max-w-[30vw]">
          {" "}
          <DialogHeader>
            <DialogTitle>Update Custom Package</DialogTitle>
            <DialogDescription>
              Update a custom package for the client by specifying credits,
              pricing, and scheduling details
            </DialogDescription>
          </DialogHeader>
          <Card className="shadow-md border rounded-lg w-full p-4 mt-4">
            <CardContent className="p-4">
              <Form {...form}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleFormSubmit();
                  }}
                  className="space-y-1.5"
                >
                  <FormField
                    control={form.control}
                    name="jobAdCredits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Ad Credits</FormLabel>

                        <FormControl>
                          <Input
                            type="text"
                            placeholder="10"
                            onInput={(e) => {
                              const target = e.target as HTMLInputElement;
                              if (target.value.length > 11) {
                                target.value = target.value.slice(0, 11);
                              }
                            }}
                            {...field}
                            onChange={(e) => {
                              const intVal = parseInt(e.target.value, 10);
                              field.onChange(isNaN(intVal) ? 0 : intVal);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="scoutEmailCredits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Scout Email Credits</FormLabel>

                        <FormControl>
                          <Input
                            type="text"
                            placeholder="10"
                            onInput={(e) => {
                              const target = e.target as HTMLInputElement;
                              if (target.value.length > 11) {
                                target.value = target.value.slice(0, 11);
                              }
                            }}
                            {...field}
                            onChange={(e) => {
                              const intVal = parseInt(e.target.value, 10);
                              field.onChange(isNaN(intVal) ? 0 : intVal);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bannerAdCredits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Banner Ad Credits</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="10"
                            onInput={(e) => {
                              const target = e.target as HTMLInputElement;
                              if (target.value.length > 11) {
                                target.value = target.value.slice(0, 11);
                              }
                            }}
                            {...field}
                            onChange={(e) => {
                              const intVal = parseInt(e.target.value, 10);
                              field.onChange(isNaN(intVal) ? 0 : intVal);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="videoAdCredits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Video Ad Credits</FormLabel>

                        <FormControl>
                          <Input
                            type="text"
                            placeholder="10"
                            onInput={(e) => {
                              const target = e.target as HTMLInputElement;
                              if (target.value.length > 11) {
                                target.value = target.value.slice(0, 11);
                              }
                            }}
                            {...field}
                            onChange={(e) => {
                              const intVal = parseInt(e.target.value, 10);
                              field.onChange(isNaN(intVal) ? 0 : intVal);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Separator />
                  <div className="grid grid-cols-4 space-x-2">
                    <div>
                      <FormField
                        control={form.control}
                        name="packageValidityInMonths"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Package Validity
                              <span className="text-red-500"> *</span>
                            </FormLabel>
                            <FormControl>
                              <Select
                                onValueChange={field.onChange}
                                value={field.value}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select month validity" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    <SelectItem value="1">1 Month</SelectItem>
                                    <SelectItem value="3">3 Months</SelectItem>
                                    <SelectItem value="6">6 Months</SelectItem>
                                    {/* <SelectItem value="9">9 Months</SelectItem> */}
                                    <SelectItem value="12">
                                      12 Months
                                    </SelectItem>
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div>
                      <FormField
                        control={form.control}
                        name="packagePrice"
                        defaultValue=""
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Package Price
                              <span className="text-red-500"> *</span>
                            </FormLabel>
                            <FormControl>
                              <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                                <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                                  {pesoSign}
                                </span>
                                <Input
                                  type="text"
                                  inputMode="decimal"
                                  placeholder="0.00"
                                  className="-me-px z-10 ps-6 shadow-none"
                                  value={field.value}
                                  onChange={(e) => {
                                    let val = e.target.value;

                                    if (val === "") {
                                      field.onChange("");
                                      return;
                                    }

                                    val = val.replace(/[^0-9.]/g, "");

                                    const parts = val.split(".");
                                    if (parts.length > 2) {
                                      val =
                                        parts[0] +
                                        "." +
                                        parts.slice(1).join("");
                                    }

                                    if (/^0[0-9]/.test(val)) {
                                      val = val.replace(/^0+/, "");
                                    }

                                    const [intPart, decPart] = val.split(".");
                                    if (intPart.length > 8) return; // Prevent more than 8 digits before dot
                                    if (decPart?.length > 2) return; // Prevent more than 2 digits after dot

                                    field.onChange(val);
                                    setPackagePrice(val ? parseFloat(val) : 0);
                                  }}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div>
                      {/* <span className="text-sm font-semibold">VAT</span> */}
                      <div>
                        <FormField
                          control={form.control}
                          name="vat"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>VAT%</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="0.00"
                                  onInput={(e) => {
                                    const target = e.target as HTMLInputElement;
                                    if (target.value.length > 2) {
                                      target.value = target.value.slice(0, 2);
                                    }
                                  }}
                                  {...field}
                                  onChange={(e) => {
                                    let val = e.target.value;

                                    if (val === "") {
                                      field.onChange("");
                                      return;
                                    }

                                    val = val.replace(/[^0-9.]/g, "");

                                    const parts = val.split(".");
                                    if (parts.length > 2) {
                                      val =
                                        parts[0] +
                                        "." +
                                        parts.slice(1).join("");
                                    }

                                    if (/^0[0-9]/.test(val)) {
                                      val = val.replace(/^0+/, "");
                                    }

                                    const [intPart, decPart] = val.split(".");
                                    if (intPart.length > 3) return; // Prevent more than 8 digits before dot
                                    if (decPart?.length > 2) return; // Prevent more than 2 digits after dot

                                    field.onChange(val);
                                    setVat(val ? parseFloat(val) : 0);
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    <div>
                      {/* <span className="text-sm font-semibold">VAT</span> */}
                      <div>
                        <FormField
                          control={form.control}
                          name="amountWithVat"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-nowrap">
                                Amount incl. vat
                              </FormLabel>
                              <FormControl>
                                <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                                  <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                                    {pesoSign}
                                  </span>
                                  <Input
                                    placeholder="0.00"
                                    className="-me-px z-10 ps-6 shadow-none"
                                    {...field}
                                    readOnly
                                    disabled
                                    value={parseFloat(field.value || 0).toFixed(
                                      2
                                    )}
                                  />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <FormField
                      control={form.control}
                      name="clientEmail"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>
                            Target Client{" "}
                            <span className="text-red-500"> *</span>
                          </FormLabel>
                          <Popover
                            open={isComboBoxOpen}
                            onOpenChange={setIsComboBoxOpen}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  disabled
                                  className={cn(
                                    "w-full justify-between",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  {field.value
                                    ? clientData?.find(
                                        (client) =>
                                          client.clientEmail === field.value
                                      )?.clientNameAndEmail
                                    : "Select a client"}
                                  <ChevronsUpDown className="opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-full p-0">
                              <Command>
                                <CommandInput
                                  placeholder="Search client..."
                                  className="h-9"
                                />
                                <CommandList>
                                  <CommandEmpty>No clients found.</CommandEmpty>
                                  <CommandGroup>
                                    {clientData?.map((client) => (
                                      <CommandItem
                                        value={client.clientEmail}
                                        key={client.clientNameAndEmail}
                                        onSelect={() => {
                                          field.onChange(client.clientEmail);
                                          setIsComboBoxOpen(false);
                                        }} // ✅ Correct way to update
                                      >
                                        {client.clientNameAndEmail}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            field.value === client.clientEmail
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />
                  <FormField
                    control={form.control}
                    name="reflectToClient"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-x-2">
                        <FormLabel
                          htmlFor="reflect-to-client"
                          className="flex items-center space-x-2 pt-1 italic"
                        >
                          To reflect it right away [Client Module]
                        </FormLabel>

                        <FormControl>
                          <Switch
                            id="reflect-to-client"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {!form.getValues("reflectToClient") && (
                    <>
                      <div className="grid grid-cols-2 items-end space-x-2 gap-4">
                        <div>
                          <span className="text-1xl font-bold">
                            Schedule Plan Update
                          </span>
                          <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Start Date</FormLabel>
                                <FormControl>
                                  <Input
                                    type="date"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div>
                          <span className="text-sm font-semibold"></span>
                          <FormField
                            control={form.control}
                            name="startTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Time</FormLabel>
                                <FormControl>
                                  <Input
                                    type="time"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 items-end space-x-2 gap-4">
                        <div>
                          <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>End Date</FormLabel>
                                <FormControl>
                                  <Input
                                    type="date"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                    disabled
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div>
                          <span className="text-sm font-semibold"></span>
                          <FormField
                            control={form.control}
                            name="endTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>End Time</FormLabel>
                                <FormControl>
                                  <Input
                                    type="time"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                    disabled
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <DialogFooter>
                    <div className="flex justify-end space-x-2">
                      <DialogClose asChild>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => form.reset()}
                        >
                          Close
                        </Button>
                      </DialogClose>
                      <Button
                        type="submit"
                        variant="default"
                        disabled={
                          updateMutation.isPending == true ? true : false
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </DialogFooter>
                </form>
              </Form>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
      {isAlertDialogOpen && (
        <AlertCustomPackageDialog
          isOpen={isAlertDialogOpen}
          onOpenChange={setIsAlertDialogOpen}
          onConfirm={handleConfirm}
          isFree={isFreeTrial}
          actionType="UPDATE"
        />
      )}
    </div>
  );
};
export default UpdateCustomPackageDialog;
