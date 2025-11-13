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
import { ICreateCustomizedPackage } from "@/models/adminModels/ICustomizedPackage";
import {
  createCustomizedPackage,
  getClients,
} from "@/services/admin/customizedpackage/customized-package-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import AlertCustomPackageDialog from "./AlertCustomPackageDialog";
import { addMonths, format } from "date-fns";
import { MultiSelect } from "@/admin/shared/components/multi-select";
const pesoSign = "\u20B1";
type CreateCustomPackageDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};
const createFormSchema = z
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
    amountWithVat: z.coerce.number().min(0, "Amount incl. VAT is required"),
    packageValidityInMonths: z.string().min(1, "Validity is required!"),
    clientEmails: z
      .string()
      .email()
      .array()
      .min(1, "Please select at least 1 client!"),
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

const CreateCustomPackageDialog = ({
  open,
  onOpenChange,
}: CreateCustomPackageDialogProps) => {
  // const [isReflectToClient, setIsReflectToClient] = useState<boolean>(true);
  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([]);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState<boolean>(false);
  const [isComboBoxOpen, setIsComboBoxOpen] = useState<boolean>(false);
  const [actionType, setActionType] = useState<string>("INSERT");
  const [amountWithVat, setAmountWithVat] = useState<number>(0);
  const [packagePrice, setPackagePrice] = useState<number>(0);
  // const [isFreeTrial, setIsFreeTrial] = useState<boolean>(false);
  const [endDate, setEndDate] = useState<string>("");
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
    enabled: open,
  });
  const form = useForm<z.infer<typeof createFormSchema>>({
    resolver: zodResolver(createFormSchema),
    defaultValues: {
      jobAdCredits: 0,
      scoutEmailCredits: 0,
      bannerAdCredits: 0,
      videoAdCredits: 0,
      reflectToClient: false,
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      vat: 0,
      packagePrice: 0,
      clientEmails: [],
      packageValidityInMonths: "",
      amountWithVat: 0,
    },
  });

  // 1. Handle form submission and trigger validation
  const handleFormSubmit = async () => {
    const result = await form.trigger();

    if (!result) {
      //console.log("Validation failed:", form.formState.errors);
      return;
    }

    const values = form.getValues();
    await onSubmit(values);
  };

  // 2. Process the form submission and ask for confirmation
  const onSubmit = async (values: z.infer<typeof createFormSchema>) => {
    console.log("Form values:", values);
    values.amountWithVat = amountWithVat;

    const isConfirmed = await confirmSubmission(); // Ask user for confirmation

    if (isConfirmed) {
      createMutation.mutate(values);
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
    console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setIsAlertDialogOpen(false);
  };
  // useEffect(() => {
  //   const vatAmount = (packagePrice * vat) / 100;
  //   const total = packagePrice + vatAmount;
  //   setAmountWithVat(parseFloat(total.toFixed(2)));
  //   form.setValue("amountWithVat", total.toFixed(2)); // update form value
  // }, [packagePrice, vat]);
  useEffect(() => {
    const calculatedAmountWithVat = packagePrice * (1 + vat / 100);
    setAmountWithVat(parseFloat(calculatedAmountWithVat.toFixed(2))); // Update amountWithVat state
  }, [packagePrice, vat]); // Dependencies: Recalculate when packagePrice or vat changes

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
      if (name === "reflectToClient" && value.reflectToClient === true) {
        form.setValue("startDate", undefined);
        form.setValue("startTime", undefined);
        form.setValue("endDate", undefined);
        form.setValue("endTime", undefined);
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

  // useEffect(() => {
  //   const subscription = form.watch((value, { name }) => {
  //     if (
  //       value.vat == 0 &&
  //       value.packagePrice == "0" &&
  //       value.amountWithVat == 0 &&
  //       value.packageValidityInMonths == "1"
  //     ) {
  //       setIsFreeTrial(true);
  //     } else {
  //       setIsFreeTrial(false);
  //       console.log(value.vat);
  //       console.log(value.packagePrice);
  //       console.log(value.amountWithVat);
  //       console.log(value.packageValidityInMonths);
  //     }
  //   });
  //   return () => subscription.unsubscribe();
  // }, []);

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: ICreateCustomizedPackage) =>
      createCustomizedPackage(data),
    onMutate: () =>
      toast.loading("Creating custom package...", {
        id: "create-custom-package",
      }),
    onSuccess: (success: any) => {
      console.log("succss");
      setAmountWithVat(0);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["customizedPackages"] });
      toast.dismiss("create-custom-package");
      toast.success(success.message);
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message);
      toast.dismiss("create-custom-package");
    },
  });
  console.log(form.watch());
  return (
    <div>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="w-full max-w-[100vw] sm:max-w-[80vw] md:max-w-[60vw] lg:max-w-[40vw] h-auto"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          {" "}
          <DialogHeader>
            <DialogTitle>Create Custom Package</DialogTitle>
            <DialogDescription className="text-xs">
              Create a custom package for the client by specifying credits,
              pricing, and scheduling details
            </DialogDescription>
          </DialogHeader>
          <Card className="shadow-md border rounded-lg w-full p-1 ">
            <CardContent className="p-3">
              <Form {...form}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleFormSubmit();
                  }}
                  className="space-y-1.5"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name="jobAdCredits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">
                            Job Ad Credits
                          </FormLabel>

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
                          <FormLabel className="text-xs">
                            Scout Email Credits
                          </FormLabel>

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
                          <FormLabel className="text-xs">
                            Banner Ad Credits
                          </FormLabel>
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
                          <FormLabel className="text-xs">
                            Video Ad Credits
                          </FormLabel>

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
                  </div>
                  <Separator />
                  <div className="grid grid-cols-4 space-x-2">
                    <div>
                      <FormField
                        control={form.control}
                        name="packageValidityInMonths"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">
                              Package Validity
                              <span className="text-red-500"> *</span>
                            </FormLabel>
                            <FormControl>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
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
                        // defaultValue=""
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">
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

                                    // Clear value if empty
                                    if (val === "") {
                                      field.onChange(""); // Clear form field
                                      setPackagePrice(0); // Reset state to 0
                                      return;
                                    }

                                    // Allow only numbers and one decimal point
                                    val = val.replace(/[^0-9.]/g, "");

                                    // Ensure only one decimal point
                                    const parts = val.split(".");
                                    if (parts.length > 2) {
                                      val =
                                        parts[0] +
                                        "." +
                                        parts.slice(1).join("");
                                    }

                                    // Prevent leading zeros in the integer part
                                    if (/^0[0-9]/.test(val)) {
                                      val = val.replace(/^0+/, "");
                                    }

                                    // Split integer and decimal parts
                                    const [intPart, decPart] = val.split(".");

                                    // Prevent more than 8 digits before the decimal point
                                    if (intPart.length > 8) return;

                                    // Prevent more than 2 digits after the decimal point
                                    if (decPart?.length > 2) return;

                                    // Update the form field and state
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
                              <FormLabel className="text-xs">VAT%</FormLabel>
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

                                    // Clear the field if it's empty
                                    if (val === "") {
                                      field.onChange(""); // Clear the form field
                                      setVat(0); // Reset the state to 0
                                      return;
                                    }

                                    // Allow only numbers and one decimal point
                                    val = val.replace(/[^0-9.]/g, "");

                                    const parts = val.split(".");
                                    if (parts.length > 2) {
                                      val =
                                        parts[0] +
                                        "." +
                                        parts.slice(1).join(""); // Ensure only one dot is present
                                    }

                                    // Prevent leading zeros in the integer part
                                    if (/^0[0-9]/.test(val)) {
                                      val = val.replace(/^0+/, "");
                                    }

                                    const [intPart, decPart] = val.split(".");

                                    // Ensure no more than 3 digits in integer part and 2 digits in decimal part
                                    if (intPart.length > 3) return;
                                    if (decPart?.length > 2) return;

                                    field.onChange(val); // Update form field
                                    setVat(val ? parseFloat(val) : 0); // Update VAT state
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
                              <FormLabel className="text-nowrap text-xs">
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
                                    // readOnly
                                    disabled
                                    value={amountWithVat.toFixed(2) || 0}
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
                      name="clientEmails"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel className="text-xs">
                            Target Client{" "}
                            <span className="text-red-500"> *</span>
                          </FormLabel>

                          <FormControl>
                            <MultiSelect
                              options={(clientData ?? []).map((client) => ({
                                label: client.clientNameAndEmail,
                                value: client.clientEmail,
                              }))}
                              onValueChange={(values) => {
                                field.onChange(values); // Pass values directly as an array
                                setSelectedFrameworks([values[0]]); // Optional for state
                              }}
                              // defaultValue={""}
                              placeholder="Select client(s)"
                              //variant="inverted"
                              //animation={2}
                              // limitTags={2}
                              maxCount={1}
                              limitTags={1}
                            />
                          </FormControl>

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
                            // onClick={() => {
                            //   setIsReflectToClient(!isReflectToClient);
                            // }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {!form.watch("reflectToClient") && (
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
                                <FormLabel className="text-xs">
                                  Start Date
                                </FormLabel>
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
                                <FormLabel className="text-xs">
                                  Start Time
                                </FormLabel>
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
                                <FormLabel className="text-xs">
                                  End Date
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="date"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                    readOnly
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
                                <FormLabel className="text-xs">
                                  End Time
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="time"
                                    className="block dark:[color-scheme:dark]"
                                    {...field}
                                    readOnly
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
                          createMutation.isPending == true ? true : false
                        }
                      >
                        {createMutation.isPending ? "Saving..." : "Save"}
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
          //isFree={isFreeTrial}
          actionType="INSERT"
        />
      )}
    </div>
  );
};
export default CreateCustomPackageDialog;
