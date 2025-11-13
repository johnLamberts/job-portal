import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getClients,
  updatePromoCodeCampaign,
} from "@/services/admin/SpecialCampaign/Voucher-PromoCode-Campaign-service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addMonths, format, parseISO } from "date-fns";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import Editor from "react-simple-wysiwyg";
import {
  IUpdateVoucherPromoCode,
  IVoucherPromoCode,
} from "@/models/adminModels/IVoucherPromocode";

type UpdateVoucherPromoCode = {
  open: boolean;
  isOpen: (open: boolean) => void;
  voucherPromoCode: IVoucherPromoCode | undefined;
};

const UpdateVoucherPromoCodeSchema = z.object({
  PromoID: z.number(),
  PromoType: z.string().min(1, "Promo Type is required."),
  Code: z.string().min(1, "Promo Code is required"),
  Description: z.string().min(1, "Description is required"),
  DiscountType: z.string().min(1, "Discount Type is required"),
  PromoAmount: z.number().min(1, "Amount is required"),
  TotalAmount: z.number().optional(),
  packageValidityInMonths: z.string().min(1, "Package Validity is required."),
  promoStock: z.string().min(1, "Promo Stock is required."),
  purchaseLimit: z.number({
    required_error: "Purchase Limit is required",
    invalid_type_error: "Purchase Limit must be a number",
  }),
  StartDate: z.string().min(1, "Start Date is required"),
  StartTime: z.string().min(1, "Start Time is required"),
  EndDate: z.string().min(1, "End Date is required"),
  EndTime: z.string().min(1, "Start Time is required"),
  clientEmail: z
    .array(z.string().email())
    .min(1, "Please select at least 1 client!"),
  TermsConditions: z.string().min(1, "Terms and Condition is required"),
  IsActive: z.string().min(1, "Status is required"),
});

const UpdateVoucherPromoCode = ({
  open,
  isOpen,
  voucherPromoCode,
}: UpdateVoucherPromoCode) => {
  const [promoType, setpromoType] = useState<string>("");
  const [discountType, setdiscountType] = useState<string>("");
  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([]);
  const [toOpen, setToOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof UpdateVoucherPromoCodeSchema>>({
    resolver: zodResolver(UpdateVoucherPromoCodeSchema),
    defaultValues: {
      PromoID: 0,
      PromoType: "",
      Code: "",
      Description: "",
      DiscountType: "",
      PromoAmount: 0,
      TotalAmount: 0,
      packageValidityInMonths: "",
      promoStock: "",
      purchaseLimit: 0,
      StartDate: "",
      StartTime: "",
      EndDate: "",
      EndTime: "",
      clientEmail: [],
      TermsConditions: "",
      IsActive: "",
    },
  });

  const [isVoucherPromoCode, setvoucherPromoCode] =
    useState<IUpdateVoucherPromoCode>({
      PromoID: 0,
      PromoType: "",
      Code: "",
      Description: "",
      DiscountType: "",
      PromoAmount: 0,
      TotalAmount: 0,
      packageValidityInMonths: "",
      promoStock: "",
      purchaseLimit: 0,
      StartDate: "",
      StartTime: "",
      EndDate: "",
      EndTime: "",
      clientEmail: [],
      TermsConditions: "",
      IsActive: "",
    });

  // Client list query
  const {
    data: clientData,
    isLoading,
    error,
    isError,
  } = useQuery({
    queryKey: ["ClientMasterData"],
    queryFn: getClients,
    staleTime: 5000,
    enabled: open,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setvoucherPromoCode((prev) => ({
      ...prev,
      [name]: [
        "PromoAmount",
        "TotalAmount",
        "packageValidityInMonths",
      ].includes(name)
        ? Number(value)
        : ["StartDate", "EndDate"].includes(name)
        ? new Date(value).toISOString().split("T")[0]
        : ["StartTime", "EndTime"].includes(name)
        ? value
        : value,
    }));
  };

  // Populate form and internal state when editing
  useEffect(() => {
    if (voucherPromoCode) {
      const transformed: IUpdateVoucherPromoCode = {
        PromoID: voucherPromoCode.promoID,
        PromoType: voucherPromoCode.promoType ?? "",
        Code: voucherPromoCode.code ?? "",
        Description: voucherPromoCode.description ?? "",
        DiscountType: voucherPromoCode.discountType ?? "",
        PromoAmount: voucherPromoCode.promoAmount ?? "",
        TotalAmount: voucherPromoCode.totalAmount ?? "",
        packageValidityInMonths: voucherPromoCode.packageValidityInMonths ?? "",
        promoStock: voucherPromoCode.promoStock ?? "Limited",
        purchaseLimit: voucherPromoCode.purchaseLimit ?? 0,
        StartDate: voucherPromoCode.startDate?.split("T")[0] ?? "",
        StartTime:
          voucherPromoCode.startDate?.split("T")[1]?.substring(0, 5) ?? "",
        EndDate: voucherPromoCode.endDate?.split("T")[0] ?? "",
        EndTime: voucherPromoCode.endDate?.split("T")[1]?.substring(0, 5) ?? "",
        clientEmail: voucherPromoCode.targetClient,
        TermsConditions: voucherPromoCode.termsConditions ?? "",
        IsActive: voucherPromoCode.isActive ? "0" : "1",
      };

      setvoucherPromoCode(transformed);
      reset(transformed);
      setpromoType(transformed.PromoType);
      setdiscountType(transformed.DiscountType);
    }
  }, [voucherPromoCode, reset]);

  // Watch form values and sync state
  useEffect(() => {
    const subscription = watch((values) => {
      setvoucherPromoCode((prev) => ({
        ...prev,
        ...values,
      }));
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  // Handle select and input changes
  const handleSelectChange = (name: string, value: string) => {
    setvoucherPromoCode((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: updatePromoCodeCampaign,
    onMutate: () => {
      toast.loading("Updating PromoCode Campaign...", {
        id: "Update-promocode-campaign",
      });
    },
    onSuccess: async () => {
      toast.dismiss("Update-promocode-campaign");
      toast.success("PromoCode Campaign updated successfully!");
      await queryClient.invalidateQueries({
        queryKey: ["PromoCodeVoucherData"],
      });
      await queryClient.refetchQueries({ queryKey: ["PromoCodeVoucherData"] });
      reset();
      isOpen(false);
    },
    onError: (error: Error) => {
      console.error("Update error:", error);
      toast.error("Failed to update PromoCode Campaign.");
      toast.dismiss("Update-promocode-campaign");
    },
  });

  const onSubmit = (data: IUpdateVoucherPromoCode) => {
    if (isVoucherPromoCode) {
      const original = JSON.stringify(isVoucherPromoCode);
      const current = JSON.stringify(data);

      if (original === current) {
        toast.warning("No changes detected.");
        return;
      }
    }

    mutation.mutate(data);
  };

  // Sync End Date and Time when validity or start changes
  const promoStock = watch("promoStock");
  const isUnlimited = promoStock === "Unlimited";
  const packageValidityInMonths = watch("packageValidityInMonths");
  const promoStartDate = watch("StartDate");
  const promoStartTime = watch("StartTime");

  useEffect(() => {
    if (packageValidityInMonths && promoStartDate && promoStartTime) {
      try {
        const startDate = parseISO(promoStartDate);
        const endDate = addMonths(startDate, parseInt(packageValidityInMonths));
        const formattedEndDate = format(endDate, "yyyy-MM-dd");

        setValue("EndDate", formattedEndDate, { shouldValidate: true });
        setValue("EndTime", promoStartTime, { shouldValidate: true });
        setvoucherPromoCode((prev) => ({
          ...prev,
          EndDate: formattedEndDate,
          EndTime: promoStartTime,
        }));
      } catch (err) {
        console.error("Invalid date or time:", err);
      }
    }
  }, [packageValidityInMonths, promoStartDate, promoStartTime]);

  useEffect(() => {
    if (isUnlimited) {
      setValue("purchaseLimit", 0, { shouldValidate: true });
    }
  }, [promoStock, isUnlimited, setValue]);

  console.log(voucherPromoCode, "DataAAAAA");
  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        {/* Header Section */}
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Update {voucherPromoCode?.promoType}
          </DialogTitle>
          {/* <DialogDescription className="text-sm text-muted-foreground">
            Once updated, the changes will be saved to the history.
          </DialogDescription> */}
        </DialogHeader>
        {/* Additional Content Section */}
        {voucherPromoCode != null && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            name="form"
            className="shadow-md border rounded-lg max-w-[92%]"
          >
            <CardContent className="p-4">
              <div>
                <div className="mb-2">
                  <div className="flex">
                    <label className="font-semibold w-[50%]">Promo Type</label>
                    {promoType === "PromoCode" && (
                      <div>
                        <label className="font-semibold ml-1 w-[50%]">
                          PromoCode
                        </label>
                      </div>
                    )}
                    {promoType === "Voucher" && (
                      <div>
                        <label className="font-semibold ml-1 w-[50%]">
                          Voucher
                        </label>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Select
                      value={watch("PromoType")}
                      onValueChange={(value) => {
                        setpromoType(value);
                        setValue("PromoType", value);
                        handleSelectChange("PromoType", value);
                      }}
                      disabled
                    >
                      <SelectTrigger className="w-[50%] border-2 rounded-lg shadow-sm shadow-black/5 px-3 py-2">
                        <SelectValue placeholder="Select Promo Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Voucher">Voucher</SelectItem>
                        <SelectItem value="PromoCode">PromoCode</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.PromoType && (
                      <span className="text-red-500">
                        {errors.PromoType.message}
                      </span>
                    )}
                    {promoType === "PromoCode" && (
                      <div className="w-[50%]">
                        <div className="flex gap-2">
                          <Input
                            type="text"
                            {...register("Code")}
                            placeholder="Enter Promo Code..."
                            className="flex-1"
                          />
                        </div>
                        {errors.Code && (
                          <span className="text-red-500">
                            {errors.Code.message}
                          </span>
                        )}
                      </div>
                    )}

                    {promoType === "Voucher" && (
                      <div className="w-[50%]">
                        <div className="flex gap-2">
                          <Input
                            type="text"
                            {...register("Code")}
                            placeholder="Enter Voucher..."
                            className="flex-1"
                            readOnly
                          />
                        </div>
                        {errors.Code && (
                          <span className="text-red-500">
                            {errors.Code.message}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <label className="font-semibold">Description</label>
                <div className="mb-2 w-full">
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      {...register("Description")}
                      placeholder="Enter Promo Description..."
                      onChange={handleChange}
                      className="flex-1"
                    />
                  </div>
                  {errors.Description && (
                    <span className="text-red-500">
                      {errors.Description.message}
                    </span>
                  )}
                </div>
                <div>
                  <div className="mb-2 w-full">
                    <label className="font-semibold">Package Validity</label>
                    <Select
                      onValueChange={(value) => {
                        setValue("packageValidityInMonths", value, {
                          shouldValidate: true,
                        });
                        handleSelectChange("packageValidityInMonths", value);
                      }}
                      value={isVoucherPromoCode.packageValidityInMonths}
                    >
                      <SelectTrigger className="w-full border-2 rounded-lg shadow-sm shadow-black/5 px-3 py-2">
                        <SelectValue placeholder="Select Package Validity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Month</SelectItem>
                        <SelectItem value="3">3 Months</SelectItem>
                        <SelectItem value="6">6 Months</SelectItem>
                        <SelectItem value="12">12 Months</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.packageValidityInMonths && (
                      <span className="text-red-500">
                        {errors.packageValidityInMonths.message}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 mb-2 w-full">
                  {/* Discount Type */}
                  <div className="flex-1">
                    <label className="font-semibold">Discount Type</label>
                    <Select
                      value={watch("DiscountType")}
                      onValueChange={(value) => {
                        setdiscountType(value);
                        setValue("DiscountType", value);
                        handleSelectChange("DiscountType", value);
                      }}
                    >
                      <SelectTrigger className="w-full border-2 rounded-lg shadow-sm shadow-black/5 px-3 py-2">
                        <SelectValue placeholder="Select Discount Type" />
                      </SelectTrigger>
                      <SelectContent className="w-auto">
                        <SelectItem value="Percentage">Percentage</SelectItem>
                        <SelectItem value="Credits">Credits</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.DiscountType && (
                      <span className="text-red-500">
                        {errors.DiscountType.message}
                      </span>
                    )}
                  </div>

                  {/* Promo Amount */}
                  <div className="flex-1 w-full">
                    <div className="flex flex-col">
                      <label className="font-semibold">Amount</label>
                      <div className="relative rounded-lg shadow-sm shadow-black/5">
                        {discountType === "Percentage" && (
                          <div>
                            <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                              %
                            </span>
                          </div>
                        )}
                        {discountType === "Credits" && (
                          <div>
                            <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                              ₱
                            </span>
                          </div>
                        )}
                        <Input
                          type="number"
                          {...register("PromoAmount")}
                          placeholder="Enter Promo Amount..."
                          className="pl-7 pr-2 py-2 rounded-lg border-2 w-full shadow-sm shadow-black/5"
                        />
                      </div>
                    </div>
                    {errors.PromoAmount && (
                      <span className="text-red-500">
                        {errors.PromoAmount.message}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div>
                {/* <h2 className="font-serif font-semibold mb-2">Promotion Stock</h2> */}
                <div className="flex mb-2">
                  <div className="flex flex-col w-full mr-1">
                    <label className="font-semibold">Purchase Limit</label>
                    <Select
                      value={watch("promoStock")}
                      onValueChange={(value) => {
                        setValue("promoStock", value);
                        handleSelectChange("promoStock", value);
                      }}
                    >
                      <SelectTrigger className="w-full mr-1 border-2 rounded-lg shadow-sm shadow-black/5 px-3 py-2">
                        <SelectValue placeholder="Select Promotion Stock" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Limited">Limited</SelectItem>
                        <SelectItem value="Unlimited">Unlimited</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.promoStock && (
                      <span className="text-red-500">
                        {errors.promoStock.message}
                      </span>
                    )}
                  </div>
                  <div className="w-full">
                    <label className="font-semibold">Set Limit</label>
                    <Input
                      {...register("purchaseLimit", { valueAsNumber: true })}
                      type="text"
                      min={isUnlimited ? 0 : 1}
                      className="relative flex rounded-lg shadow-sm shadow-black/5"
                      maxLength={7}
                      disabled={promoStock === "Unlimited"}
                      onInput={(e) => {
                        e.currentTarget.value = e.currentTarget.value.replace(
                          /\D/g,
                          ""
                        );
                      }}
                    />
                    {errors.purchaseLimit && (
                      <span className="text-red-500">
                        {errors.purchaseLimit.message}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex">
                  <div className="flex-1 items-center gap-x-2 mr-1">
                    <label className="font-semibold">Start Date</label>
                    <Input
                      type="date"
                      {...register("StartDate")}
                      value={
                        isVoucherPromoCode.StartDate
                          ? format(
                              new Date(isVoucherPromoCode.StartDate),
                              "yyyy-MM-dd"
                            )
                          : ""
                      }
                      onChange={(e) => {
                        handleChange(e);
                        setValue("StartDate", e.target.value, {
                          shouldValidate: true,
                        });
                      }}
                      className="w-full block"
                    />
                    {errors.StartDate && (
                      <span className="text-red-500">
                        {errors.StartDate.message}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="items-center gap-x-2">
                      <label className="font-semibold">Time</label>
                      <Input
                        type="time"
                        {...register("StartTime")}
                        value={isVoucherPromoCode.StartTime}
                        onChange={(e) => {
                          handleChange(e);
                          setValue("StartTime", e.target.value, {
                            shouldValidate: true,
                          });
                        }}
                        className="w-full block"
                      />
                      {errors.StartTime && (
                        <span className="text-red-500">
                          {errors.StartTime.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex mb-2 mt-4">
                  <div className=" flex-1 items-center gap-x-2 mr-1">
                    <label className="font-semibold">End Date</label>
                    <Input
                      type="date"
                      {...register("EndDate")}
                      value={isVoucherPromoCode.EndDate}
                      onChange={(e) => {
                        handleChange(e);
                        setValue("EndDate", e.target.value, {
                          shouldValidate: true,
                        });
                      }}
                      className="w-full block"
                    />
                    {errors.EndDate && (
                      <span className="text-red-500">
                        {errors.EndDate.message}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="items-center gap-x-2">
                      <label className="font-semibold">Time</label>
                      <Input
                        type="time"
                        {...register("EndTime")}
                        value={isVoucherPromoCode.EndTime}
                        onChange={(e) => {
                          handleChange(e);
                          setValue("EndTime", e.target.value, {
                            shouldValidate: true,
                          });
                        }}
                        className="w-full block"
                      />
                      {errors.EndTime && (
                        <span className="text-red-500">
                          {errors.EndTime.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex">
                  <div className="mb-2 w-[49.5%] mr-1">
                    <label className="font-semibold">
                      Target Client <span className="text-red-500">*</span>
                    </label>

                    {/* Dropdown Trigger */}
                    <div
                      onClick={() => setToOpen(!toOpen)}
                      className=" border-2 rounded-lg shadow-sm shadow-black/5 px-3 py-2 mt-2 bg-white cursor-pointer"
                    >
                      {watch("clientEmail")?.length > 0
                        ? `${watch("clientEmail").length} client(s) selected`
                        : "Select client(s)"}
                    </div>

                    {/* Dropdown Panel */}
                    {toOpen && (
                      <div className="absolute z-10 mt-1 max-w-[100%] min-w-[89%] bg-white border border-gray-300 rounded-lg max-h-60 overflow-y-auto shadow-md">
                        <div className="p-2">
                          <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded"
                          />
                        </div>
                        <div className="flex flex-col p-2 gap-2">
                          {isLoading ? (
                            <p className="text-sm text-gray-500">
                              Loading clients...
                            </p>
                          ) : isError ? (
                            <p className="text-sm text-red-500">
                              Failed to load clients
                            </p>
                          ) : (
                            (clientData ?? [])
                              .filter((client) =>
                                client.industry
                                  .toLowerCase()
                                  .includes(searchTerm.toLowerCase())
                              )
                              /** .map((client) => {
                                const value = client.clientEmail;
                                const selected = watch("clientEmail") || [];

                                const isChecked = selected.includes(value);
                                const newValue = isChecked
                                  ? selected.filter((v) => v !== value)
                                  : [...selected, value];
                                return (
                                  <label
                                    key={value}
                                    htmlFor={`client-${value}`}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    <input
                                      id={`client-${value}`}
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {
                                        setValue("clientEmail", newValue, {
                                          shouldValidate: true,
                                        });
                                      }}
                                      className="h-4 w-4"
                                    />
                                    {client.clientName}
                                  </label>
                                );
                              }) **/
                              .map((client) => {
                                const email = client.clientEmail?.trim();
                                const selectedEmails =
                                  watch("clientEmail") || [];
                                const isChecked =
                                  selectedEmails.includes(email);

                                return (
                                  <label
                                    key={email}
                                    htmlFor={`client-${email}`}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    <input
                                      id={`client-${email}`}
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={(e) => {
                                        const updatedEmails = e.target.checked
                                          ? [...selectedEmails, email]
                                          : selectedEmails.filter(
                                              (v) => v !== email
                                            );

                                        setValue("clientEmail", updatedEmails, {
                                          shouldValidate: true,
                                        });
                                        setvoucherPromoCode((prev) => ({
                                          ...prev,
                                          clientEmail: updatedEmails,
                                        }));
                                      }}
                                      className="h-4 w-4"
                                    />
                                    {client.clientName}{" "}
                                    <span className="text-gray-500 text-xs">
                                      ({client.clientEmail})
                                    </span>
                                  </label>
                                );
                              })
                          )}
                        </div>
                      </div>
                    )}
                    {errors.clientEmail && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.clientEmail.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col col-auto mb-2 w-[49%]">
                    <label className="font-semibold mb-2.5">Status</label>
                    <Select
                      value={watch("IsActive")}
                      onValueChange={(value) => {
                        setValue("IsActive", value);
                        handleSelectChange("IsActive", value);
                      }}
                    >
                      <SelectTrigger className="w-auto border-2 rounded-lg shadow-sm shadow-black/5 px-3 py-2">
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent className="w-auto">
                        <SelectItem value="0">Active</SelectItem>
                        <SelectItem value="1">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.IsActive && (
                      <span className="text-red-500">
                        {errors.IsActive.message}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-2 w-[100%]">
                  <label className="font-semibold">
                    Terms & Conditions <span className="text-red-500">*</span>
                  </label>
                  <div className="mb-2">
                    <Editor
                      value={watch("TermsConditions") || ""}
                      onChange={(e) =>
                        setValue("TermsConditions", e.target.value)
                      }
                      onPaste={(e) => {
                        const clipboardItems = Array.from(
                          e.clipboardData?.items ?? []
                        );
                        const hasImageFile = clipboardItems.some((item) =>
                          item.type.startsWith("image/")
                        );
                        const html =
                          e.clipboardData?.getData("text/html") || "";
                        const hasImageTag =
                          /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(html);

                        if (hasImageFile || hasImageTag) {
                          e.preventDefault();
                          toast.info("Pasting images is not allowed!");
                        }
                      }}
                      containerProps={{
                        style: {
                          height: "15vh",
                          resize: "vertical",
                          overflowY: "auto",
                        },
                      }}
                    />
                    {errors.TermsConditions && (
                      <span className="text-red-500">
                        {errors.TermsConditions.message}
                      </span>
                    )}
                  </div>
                </div>
                <CardFooter className="relative h-10">
                  <Button
                    className="absolute bottom-0 right-0 top-0 mb-2"
                    variant="default"
                    type="submit"
                    disabled={mutation?.status === "pending"}
                  >
                    {mutation?.status === "pending" ? "Saving..." : "Save"}
                  </Button>
                </CardFooter>
              </div>
            </CardContent>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UpdateVoucherPromoCode;
