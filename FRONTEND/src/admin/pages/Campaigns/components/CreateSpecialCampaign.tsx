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
import { Separator } from "@/components/ui/separator";
import { ICreateSpecialCampaign } from "@/models/adminModels/ISpecialCampaign";
import { insertSpecialCampaign } from "@/services/admin/SpecialCampaign/Special-Campaign-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addMonths, format, parseISO } from "date-fns";
import {
  Binoculars,
  Newspaper,
  Image,
  Video,
  Trash,
  CirclePlus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

type CreateSpecialCampaignDialog = {
  open: boolean;
  isOpen: (open: boolean) => void;
};

const SpecialCampaignSchema = z
  .object({
    specialCampaignId: z.number().optional(),
    packageValidityInMonths: z.string().min(1, "Package Validity is required."),
    promoTitle: z.string().min(1, "Promo Title is required."),
    promoStock: z.string().min(1, "Promo Stock is required."),
    purchaseLimit: z.number({
      required_error: "Purchase Limit is required",
      invalid_type_error: "Purchase Limit must be a number",
    }),
    promoStartDate: z.string().min(1, "Promo Date is required"),
    promoStartTime: z.string().min(1, "Promo start is required"),
    promoEndDate: z.string().min(1, "Promo EndDate is required"),
    promoEndTime: z.string().min(1, "Promo EndTime is required"),
    newPrice: z.number().min(0),
    jobAdCredits: z.number().min(0),
    videoAdCredits: z.number().min(0),
    bannerAdCredits: z.number().min(0),
    scoutEmailCredits: z.number().min(0),
    originalPrice: z.number().min(1, "Original Price is required"),
    discount: z.number().min(0),
    vat: z.number().min(0),
    sellingPoints: z.array(z.string()).optional(),
  })
  .superRefine((data, ctx) => {
    const isUnlimited = data.promoStock === "Unlimited";

    if (isUnlimited && data.purchaseLimit < 0) {
      ctx.addIssue({
        path: ["purchaseLimit"],
        code: z.ZodIssueCode.too_small,
        minimum: 0,
        type: "number",
        inclusive: true,
        message: "Purchase Limit must be at least 0 for Unlimited stock.",
      });
    }

    if (!isUnlimited && data.purchaseLimit < 1) {
      ctx.addIssue({
        path: ["purchaseLimit"],
        code: z.ZodIssueCode.too_small,
        minimum: 1,
        type: "number",
        inclusive: true,
        message: "Purchase Limit must be at least 1 for Limited stock.",
      });
    }
  });

const CreateSpecialCampaignDialog = ({
  open,
  isOpen,
}: CreateSpecialCampaignDialog) => {
  const [inputValue, setInputValue] = useState<string[]>([""]);
  const [isReflectToClient, setIsReflectToClient] = useState<boolean>(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof SpecialCampaignSchema>>({
    resolver: zodResolver(SpecialCampaignSchema),
    defaultValues: {
      specialCampaignId: 0,
      packageValidityInMonths: "",
      promoTitle: "",
      promoStock: "",
      purchaseLimit: 0,
      promoStartDate: "",
      promoStartTime: "",
      promoEndDate: "",
      promoEndTime: "",
      newPrice: 0,
      jobAdCredits: 0,
      videoAdCredits: 0,
      bannerAdCredits: 0,
      scoutEmailCredits: 0,
      originalPrice: 0,
      discount: 0,
      vat: 0,
      sellingPoints: [],
    },
  });
  const [packageData, setPackageData] = useState<ICreateSpecialCampaign>({
    specialCampaignId: 0,
    packageValidityInMonths: "",
    promoTitle: "",
    promoStock: "",
    purchaseLimit: 0,
    promoStartDate: "",
    promoStartTime: "",
    promoEndDate: "",
    promoEndTime: "",
    newPrice: 0,
    jobAdCredits: 0,
    videoAdCredits: 0,
    bannerAdCredits: 0,
    scoutEmailCredits: 0,
    originalPrice: 0,
    discount: 0,
    vat: 0,
    sellingPoints: [],
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setPackageData((prev) => ({
      ...prev,
      [name]: [
        "packageValidityInMonths",
        "purchaseLimit",
        "jobAdCredits",
        "videoAdCredits",
        "bannerAdCredits",
        "scoutEmailCredits",
        "originalPrice",
        "newPrice",
        "discount",
        "vat",
        "setLimit",
      ].includes(name)
        ? Number(value)
        : ["promoStartDate", "promoEndDate"].includes(name)
        ? new Date(value).toISOString().split("T")[0]
        : ["promoStartTime", "promoEndTime"].includes(name)
        ? value
        : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setPackageData((prev) => ({
      ...prev,
      [name]: ["discount", "vat", "promoStock"].includes(name)
        ? Number(value)
        : value,
    }));
  };

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: insertSpecialCampaign,
    onMutate: () => {
      toast.loading("Creating Special Campaign...", {
        id: "Create-special-campaign",
      });
    },
    onSuccess: async () => {
      toast.dismiss("Create-special-campaign");
      toast.success("Special Campaign saved successfully!");
      await queryClient.invalidateQueries({
        queryKey: ["SpecialCampaignMasterData"],
      });
      await queryClient.refetchQueries({
        queryKey: ["SpecialCampaignMasterData"],
      });
      setTimeout(() => isOpen(false), 100);
      reset();
    },
    onError: (error: Error) => {
      console.error("Error inserting Special Campaign:", error);
      toast.error("Failed to insert Special Campaign.");
      toast.dismiss("Create-special-campaign");
    },
  });
  const onSubmit = (data: z.infer<typeof SpecialCampaignSchema>) => {
    console.log(data, "Data to be insert");
    mutation.mutate(data);
  };

  const addInput = () => {
    setInputValue((prev) => [...prev, ""]);
  };

  const removeInput = (index: number) => {
    setInputValue((prev) => prev.filter((_, i) => i !== index));
  };

  const updateInputValue = (index: number, value: string) => {
    const updatedInputs = [...inputValue];
    updatedInputs[index] = value;
    setInputValue(updatedInputs);
  };

  // Watch values
  const originalPrice = watch("originalPrice");
  const discount = watch("discount");
  const promoStock = watch("promoStock");
  const isUnlimited = promoStock === "Unlimited";
  const packageValidityInMonths = watch("packageValidityInMonths");
  const promoStartDate = watch("promoStartDate");
  const promoStartTime = watch("promoStartTime");

  useEffect(() => {
    if (originalPrice && discount !== undefined) {
      const discountedAmount = (originalPrice * discount) / 100;
      const calculatedNewPrice = originalPrice - discountedAmount;
      setValue("newPrice", Number(calculatedNewPrice.toFixed(2)));
    }
  }, [originalPrice, discount, setValue]);

  useEffect(() => {
    if (packageValidityInMonths && promoStartDate && promoStartTime) {
      try {
        const startDate = parseISO(promoStartDate);
        const endDate = addMonths(startDate, parseInt(packageValidityInMonths));

        setPackageData((prev) => ({
          ...prev,
          promoEndDate: format(endDate, "yyyy-MM-dd"),
          promoEndTime: promoStartTime,
        }));
        setValue("promoEndDate", format(endDate, "yyyy-MM-dd"), {
          shouldValidate: true,
        });
        setValue("promoEndTime", promoStartTime, { shouldValidate: true });
      } catch (err) {
        console.error("Invalid date/time format", err);
      }
    }
  }, [packageValidityInMonths, promoStartDate, promoStartTime]);

  useEffect(() => {
    if (promoStock == "Unlimited") {
      setValue("purchaseLimit", 0);
    }
  }, [promoStock, setValue]);

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        {" "}
        {/*p-6 space-y-6*/}
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Create Special Campaign
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="shadow-md border rounded-lg dark:bg-[hsl(20_8%_12%)]"
        >
          <CardContent className="p-4">
            <div>
              <label className="font-semibold">Promo Title</label>
              <Input
                type="text"
                {...register("promoTitle")}
                placeholder="Enter Promo Title..."
                className="flex-1"
              />
              {errors.promoTitle && (
                <span className="text-red-500">
                  {errors.promoTitle.message}
                </span>
              )}
            </div>

            <div className="flex items-center gap-x-2">
              <div className="flex items-center gap-2 text-sm font-semibold border-2 border-gray-300 bg-white px-3 py-2 w-80 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                <Newspaper className="w-5 h-5 text-gray-600" />
                Job Ad Credits
              </div>
              <Input
                type="text"
                {...register("jobAdCredits", { valueAsNumber: true })}
                placeholder="00"
                className="flex-1"
                min={1}
                maxLength={7}
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.replace(
                    /\D/g,
                    ""
                  );
                }}
              />
              {errors.jobAdCredits && (
                <span className="text-red-500">
                  {errors.jobAdCredits.message}
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-x-2 text-sm font-semibold">
                <div className="flex items-center gap-2 w-80 border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                  <Binoculars className="w-5 h-5 text-gray-600" />
                  Scout Email Credits
                </div>
                <Input
                  type="text"
                  {...register("scoutEmailCredits", { valueAsNumber: true })}
                  placeholder="00"
                  className="flex-1"
                  min={1}
                  maxLength={7}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(
                      /\D/g,
                      ""
                    );
                  }}
                />
                {errors.scoutEmailCredits && (
                  <span className="text-red-500">
                    {errors.scoutEmailCredits.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-x-2 text-sm font-semibold">
                <div className="flex items-center gap-2 w-80 border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                  <Video className="w-5 h-5 text-gray-600" />
                  Video Ad Credits
                </div>
                <Input
                  type="text"
                  {...register("videoAdCredits", { valueAsNumber: true })}
                  placeholder="00"
                  className="flex-1"
                  min={1}
                  maxLength={7}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(
                      /\D/g,
                      ""
                    );
                  }}
                />
                {errors.videoAdCredits && (
                  <span className="text-red-500">
                    {errors.videoAdCredits.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-x-2 text-sm font-semibold">
                <div className="flex items-center gap-2 w-80 border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                  <Image className="w-5 h-5 text-gray-600" />
                  Banner Ad Credits
                </div>
                <Input
                  type="text"
                  {...register("bannerAdCredits", { valueAsNumber: true })}
                  placeholder="00"
                  className="flex-1"
                  min={1}
                  maxLength={7}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(
                      /\D/g,
                      ""
                    );
                  }}
                />
                {errors.bannerAdCredits && (
                  <span className="text-red-500">
                    {errors.bannerAdCredits.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <div>
                <label className="text-sm font-semibold">
                  Package Validity
                </label>
                <Select
                  onValueChange={(value) => {
                    setValue("packageValidityInMonths", value, {
                      shouldValidate: true,
                    });
                    handleSelectChange("packageValidityInMonths", value);
                  }}
                  value={packageData.packageValidityInMonths}
                >
                  <SelectTrigger className="w-full border-2 border-gray-300 bg-white px-3 py-2 mb-4 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                    <SelectValue placeholder="Select Package Validity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="1"
                      className="cursor-pointer hover:bg-gray-500 hover:text-white"
                    >
                      1 Month
                    </SelectItem>
                    <SelectItem
                      value="3"
                      className="cursor-pointer hover:bg-gray-500 hover:text-white"
                    >
                      3 Months
                    </SelectItem>
                    <SelectItem
                      value="6"
                      className="cursor-pointer hover:bg-gray-500 hover:text-white"
                    >
                      6 Months
                    </SelectItem>
                    <SelectItem
                      value="12"
                      className="cursor-pointer hover:bg-gray-500 hover:text-white"
                    >
                      12 Months
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.packageValidityInMonths && (
                  <span className="text-red-500">
                    {errors.packageValidityInMonths.message}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 w-full">
              {inputValue.map((value, index) => (
                <div key={index} className="flex space-x-2 w-full">
                  <Input
                    type="text"
                    {...register(`sellingPoints[${index}]`)}
                    placeholder="Enter selling point..."
                    value={value}
                    onChange={(e) => updateInputValue(index, e.target.value)}
                  />
                  {index !== 0 && index === inputValue.length - 1 && (
                    <Button
                      onClick={() => removeInput(index)}
                      variant="destructive"
                    >
                      <Trash />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            <Separator />
            <div className="flex justify-end w-full">
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  addInput();
                }}
                className="flex items-center gap-2 dark:bg-[hsl(20_8%_12%)]"
                variant="outline"
              >
                <CirclePlus /> Add Selling Point
              </Button>
            </div>

            <Separator />

            <div>
              <h2 className="font-serif font-semibold mb-2">Package Pricing</h2>
              <div className="flex">
                <div className="flex flex-col gap-y-2 mr-1 w-full">
                  <label className="text-sm font-semibold">Price</label>
                  <Input
                    {...register("originalPrice", { valueAsNumber: true })}
                    placeholder="0.00"
                    type="text"
                    min={1}
                    maxLength={10}
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value.replace(
                        /\D/g,
                        ""
                      );
                    }}
                    className="relative flex rounded-lg shadow-sm shadow-black/5"
                  />
                  {errors.originalPrice && (
                    <span className="text-red-500">
                      {errors.originalPrice.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-y-2 mr-1 w-full">
                  <label className="text-sm font-semibold">Discount</label>
                  <div>
                    <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                      <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground"></span>
                      <Input
                        {...register("discount", {
                          valueAsNumber: true,
                          pattern: {
                            value: /^[0-9]*$/,
                            message: "Only numbers are allowed",
                          },
                          validate: (value) =>
                            (value >= 1 && value <= 100) ||
                            "Discount must be between 1 and 100",
                        })}
                        placeholder="00"
                        type="text"
                        inputMode="numeric"
                        maxLength={3}
                        onInput={(e) => {
                          e.currentTarget.value = e.currentTarget.value.replace(
                            /\D/g,
                            ""
                          );
                        }}
                        className="-me-px z-10 rounded-e-none ps-3 shadow-none"
                      />
                      <span className="inline-flex items-center border border-input bg-gray-200 px-1 text-xs text-muted-foreground dark:bg-[hsl(20_8%_12%)]">
                        %OFF
                      </span>
                    </div>
                  </div>
                  {errors.discount && (
                    <span className="text-red-500">
                      {errors.discount.message}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-y-2 mr-1 w-full">
                  <label className="text-sm font-semibold">New Price</label>
                  <Input
                    {...register("newPrice", { valueAsNumber: true })}
                    placeholder="0.00"
                    type="number"
                    className="relative flex rounded-lg shadow-sm shadow-black/5"
                    disabled
                  />
                </div>

                <div className="flex flex-col gap-y-2 mr-1 w-full">
                  <label className="text-sm font-semibold">VAT%</label>
                  <Input
                    {...register("vat", {
                      valueAsNumber: true,
                      pattern: {
                        value: /^[0-9]*$/,
                        message: "Only numbers are allowed",
                      },
                      validate: (value) =>
                        (value >= 1 && value <= 100) ||
                        "VAT must be between 1 and 100",
                    })}
                    placeholder="00"
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value.replace(
                        /\D/g,
                        ""
                      );
                    }}
                    className="relative flex rounded-lg shadow-sm shadow-black/5"
                  />
                  {errors.vat && (
                    <span className="text-red-500">{errors.vat.message}</span>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="font-serif font-semibold mb-2">Promotion Stock</h2>
              <div className="flex">
                <div className="flex flex-col gap-y-1 w-full mr-1">
                  <label className="text-sm font-semibold">
                    Purchase Limit
                  </label>
                  <Select
                    value={watch("promoStock")}
                    onValueChange={(value) => {
                      setValue("promoStock", value);
                      handleSelectChange("promoStock", value);
                    }}
                  >
                    <SelectTrigger className=" mr-1 border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                      <SelectValue placeholder="Select Promotion Stock" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        value="Limited"
                        className="cursor-pointer hover:bg-gray-500 hover:text-white"
                      >
                        Limited
                      </SelectItem>
                      <SelectItem
                        value="Unlimited"
                        className="cursor-pointer hover:bg-gray-500 hover:text-white"
                      >
                        Unlimited
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.promoStock && (
                    <span className="text-red-500">
                      {errors.promoStock.message}
                    </span>
                  )}
                </div>
                <div className="w-full">
                  <label className="text-sm font-semibold">Set Limit</label>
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

            <Separator />
            <div></div>
            <div>
              <h2 className="font-serif font-semibold mb-2">
                Posting Schedule
              </h2>
              <div className="flex">
                <div className="w-full mr-1">
                  <label>Start Date</label>
                  <Input
                    {...register("promoStartDate")}
                    type="date"
                    value={
                      packageData.promoStartDate
                        ? format(
                            new Date(packageData.promoStartDate),
                            "yyyy-MM-dd"
                          )
                        : ""
                    }
                    onChange={(e) => {
                      handleChange(e);
                      setValue("promoStartDate", e.target.value, {
                        shouldValidate: true,
                      });
                    }}
                    className="mr-1 block dark:[color-scheme:dark]"
                  />
                  {errors.promoStartDate && (
                    <span className="text-red-500">
                      {errors.promoStartDate.message}
                    </span>
                  )}
                </div>
                <div className="w-full">
                  <label>Time</label>
                  <Input
                    {...register("promoStartTime")}
                    type="time"
                    className="block dark:[color-scheme:dark]"
                    value={packageData.promoStartTime}
                    onChange={(e) => {
                      handleChange(e);
                      setValue("promoStartTime", e.target.value, {
                        shouldValidate: true,
                      });
                    }}
                  />
                  {errors.promoStartTime && (
                    <span className="text-red-500">
                      {errors.promoStartTime.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex">
                <div className="w-full mr-1">
                  <label>End Date</label>
                  <Input
                    {...register("promoEndDate")}
                    type="date"
                    className="mr-1 block dark:[color-scheme:dark]"
                    value={packageData.promoEndDate}
                    onChange={(e) => {
                      handleChange(e);
                      setValue("promoEndDate", e.target.value, {
                        shouldValidate: true,
                      });
                    }}
                  />
                  {errors.promoEndDate && (
                    <span className="text-red-500">
                      {errors.promoEndDate.message}
                    </span>
                  )}
                </div>
                <div className="w-full">
                  <label>End Time</label>
                  <Input
                    {...register("promoEndTime")}
                    type="time"
                    className="block dark:[color-scheme:dark]"
                    value={packageData.promoEndTime}
                    onChange={(e) => {
                      handleChange(e);
                      setValue("promoEndTime", e.target.value, {
                        shouldValidate: true,
                      });
                    }}
                  />
                  {errors.promoEndTime && (
                    <span className="text-red-500">
                      {errors.promoEndTime.message}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="relative h-10">
            <Button
              className="absolute bottom-0 right-4 mb-2"
              variant="default"
              type="submit"
              disabled={mutation.status === "pending"}
            >
              {mutation.status === "pending" ? "Saving..." : "Save"}
            </Button>
          </CardFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
export default CreateSpecialCampaignDialog;
