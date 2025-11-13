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
import { formatNumber } from "@/helpers/numberFormatter";
import {
  ICreateSpecialCampaign,
  IPackage,
} from "@/models/adminModels/ISpecialCampaign";
import { updateSpecialCampaign } from "@/services/admin/SpecialCampaign/Special-Campaign-service";
import { Switch } from "@mui/material";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Separator } from "@radix-ui/react-separator";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addMonths, format, parseISO } from "date-fns";

import {
  Binoculars,
  Newspaper,
  Image,
  Video,
  CirclePlus,
  Trash,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

type UpdateSpecialCampaignDialogProps = {
  open: boolean;
  isOpen: (open: boolean) => void;
  packageData: IPackage | undefined;
};

const UpdateSpecialCampaignSchema = z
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
    discount: z.number().min(1, "Discount is required"),
    vat: z.number().min(1, "VAT is required"),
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

const UpdateSpecialCampaignDialog = ({
  open,
  isOpen,
  packageData,
}: UpdateSpecialCampaignDialogProps) => {
  const [sellingPoints, setSellingPoints] = useState<string[]>([]);
  const [inputs, setInputs] = useState<string[]>([""]);
  const [isReflectToClient, setIsReflectToClient] = useState<boolean>(false);
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof UpdateSpecialCampaignSchema>>({
    resolver: zodResolver(UpdateSpecialCampaignSchema),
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
  const [isPackageData, setPackageData] = useState<ICreateSpecialCampaign>({
    specialCampaignId: 0,
    packageValidityInMonths: packageData?.packageValidityInMonths || "",
    promoTitle: "",
    promoStock: "",
    purchaseLimit: 0,
    promoStartDate: "",
    promoStartTime: "",
    promoEndTime: "",
    promoEndDate: "",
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

  //Watch Values
  const promoTitle = watch("promoTitle");
  const promoStock = watch("promoStock");
  const packageValidityInMonths = watch("packageValidityInMonths");
  const purchaseLimit = watch("purchaseLimit");
  const originalPrice = watch("originalPrice");
  const isUnlimited = promoStock === "Unlimited";
  const jobAdCredits = watch("jobAdCredits");
  const videoAdCredits = watch("videoAdCredits");
  const bannerAdCredits = watch("bannerAdCredits");
  const scoutEmailCredits = watch("scoutEmailCredits");
  const newPrice = watch("newPrice");
  const vat = watch("vat");
  const discount = watch("discount");

  useEffect(() => {
    if (!isPackageData) return;

    if (isPackageData.packageValidityInMonths !== undefined) {
      setValue(
        "packageValidityInMonths",
        isPackageData.packageValidityInMonths
      );
    }
    if (isPackageData.promoTitle !== undefined) {
      setValue("promoTitle", isPackageData.promoTitle);
    }
    if (isPackageData.promoStock !== undefined) {
      setValue("promoStock", isPackageData.promoStock);
    }
    if (isPackageData.purchaseLimit !== undefined) {
      setValue("purchaseLimit", isPackageData.purchaseLimit);
    }
    if (isPackageData.promoEndDate !== undefined) {
      setValue("promoEndDate", isPackageData.promoEndDate);
    }
    if (isPackageData.promoEndTime !== undefined) {
      setValue("promoEndTime", isPackageData.promoEndTime);
    }
    if (isPackageData.promoStartDate !== undefined) {
      setValue("promoStartDate", isPackageData.promoStartDate);
    }
    if (isPackageData.promoStartTime !== undefined) {
      setValue("promoStartTime", isPackageData.promoStartTime);
    }
    if (isPackageData.jobAdCredits !== undefined) {
      setValue("jobAdCredits", isPackageData.jobAdCredits);
    }
    if (isPackageData.videoAdCredits !== undefined) {
      setValue("videoAdCredits", isPackageData.videoAdCredits);
    }
    if (isPackageData.bannerAdCredits !== undefined) {
      setValue("bannerAdCredits", isPackageData.bannerAdCredits);
    }
    if (isPackageData.scoutEmailCredits !== undefined) {
      setValue("scoutEmailCredits", isPackageData.scoutEmailCredits);
    }
    if (isPackageData.originalPrice !== undefined) {
      setValue("originalPrice", isPackageData.originalPrice);
    }
    if (isPackageData.discount !== undefined) {
      setValue("discount", isPackageData.discount);
    }
    if (isPackageData.vat !== undefined) {
      setValue("vat", isPackageData.vat);
    }
    if (isPackageData.newPrice !== undefined) {
      setValue("newPrice", isPackageData.newPrice);
    }
  }, [isPackageData, setValue]);

  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: updateSpecialCampaign,
    onMutate: () => {
      toast.loading("Updating Special Campaign...", {
        id: "Update-special-campaign",
      });
    },
    onSuccess: async () => {
      toast.success("Campaign updated successfully!");
      toast.dismiss("Update-special-campaign");
      await queryClient.invalidateQueries({
        queryKey: ["SpecialCampaignMasterData"],
      });
      await queryClient.refetchQueries({
        queryKey: ["SpecialCampaignMasterData"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["SpecialCampaignHistoryMasterData"],
      });
      await queryClient.refetchQueries({
        queryKey: ["SpecialCampaignHistoryMasterData"],
      });
      isOpen(false);
      reset();
    },
    onError: (error: Error) => {
      console.error("Error updating campaign:", error);
      toast.error("An error occurred. Please try again.");
      toast.dismiss("Update-special-campaign");
      reset();
    },
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setPackageData((prev) => {
      let updatedData = { ...prev };

      const isDateField = name === "promoStartDate" || name === "promoEndDate";
      const isTimeField = name === "promoStartTime" || name === "promoEndTime";
      const isStart = name.includes("Start");

      if (isDateField || isTimeField) {
        const dateKey = isStart ? "promoStartDate" : "promoEndDate";
        const currentRaw = prev[dateKey] || new Date().toISOString();
        const currentDatetime = new Date(currentRaw);
        setValue(
          "promoStartDate",
          format(currentDatetime, "yyyy-MM-dd HH:mm"),
          {
            shouldValidate: true,
          }
        );
        setValue("promoStartTime", format(currentDatetime, "HH:mm"), {
          shouldValidate: true,
        });
        if (isNaN(currentDatetime.getTime())) {
          currentDatetime.setTime(Date.now());
        }

        let newDateTime = new Date(currentDatetime);

        if (isDateField) {
          const [year, month, day] = value.split("-");
          newDateTime.setFullYear(+year);
          newDateTime.setMonth(+month - 1);
          newDateTime.setDate(+day);
        } else {
          const [hours, minutes, seconds] = value.split(":").map(Number);
          newDateTime.setHours(hours || 0);
          newDateTime.setMinutes(minutes || 0);
          newDateTime.setSeconds(seconds ?? 0);
        }

        updatedData[dateKey] = newDateTime.toISOString();
        updatedData.promoStartTime = format(newDateTime, "HH:mm");
        updatedData.promoEndTime = format(newDateTime, "HH:mm");
        if (
          isStart &&
          updatedData.promoStartDate &&
          updatedData.packageValidityInMonths
        ) {
          const startDate = parseISO(updatedData.promoStartDate);
          const months = parseInt(updatedData.packageValidityInMonths);
          const calculatedEnd = addMonths(startDate, months);
          updatedData.promoEndDate = calculatedEnd.toISOString();
        }
      } else {
        const numericFields = [
          "purchaseLimit",
          "jobAdCredits",
          "videoAdCredits",
          "bannerAdCredits",
          "scoutEmailCredits",
          "originalPrice",
          "newPrice",
          "discount",
          "vat",
        ];

        const updatedValue = numericFields.includes(name)
          ? Number(value) || 0
          : value;

        updatedData[name] = updatedValue;

        if (name === "packageValidityInMonths" && updatedData.promoStartDate) {
          const startDate = parseISO(updatedData.promoStartDate);
          const months = parseInt(value);
          const calculatedEnd = addMonths(startDate, months);
          updatedData.promoEndDate = calculatedEnd.toISOString();
        }

        if (name === "originalPrice" || name === "discount") {
          const original =
            name === "originalPrice" ? Number(value) : prev.originalPrice;
          const discount = name === "discount" ? Number(value) : prev.discount;
          const calculatedPrice = original - original * (discount / 100);
          updatedData.newPrice = parseFloat(calculatedPrice.toFixed());
        }
      }

      return updatedData;
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setPackageData((prev) => ({
      ...prev,
      [name]: ["purchaseLimit", "discount", "vat"].includes(name)
        ? Number(value) || 0
        : value,
    }));
  };

  const handleReflectToClient = () => {
    const newState = !isReflectToClient;
    setIsReflectToClient(newState);

    const now = new Date();
    const formatted = format(now, "yyyy-MM-dd HH:mm");

    const updatedStart = newState
      ? formatted
      : packageData?.promoStartDate || formatted;

    const datePart = format(new Date(updatedStart), "yyyy-MM-dd");
    const timePart = format(new Date(updatedStart), "HH:mm");

    const updatedPromoStart = parseISO(updatedStart);

    const updatedPackage = {
      ...packageData,
      promoTitle: promoTitle,
      packageValidityInMonths: packageValidityInMonths,
      promoStartDate: updatedPromoStart,
      promoStartTime: timePart,
      sellingPoints: inputs,
      promoStock: promoStock,
      purchaseLimit: purchaseLimit,
      originalPrice: originalPrice,
      isUnlimited: isUnlimited,
      jobAdCredits: jobAdCredits,
      videoAdCredits: videoAdCredits,
      bannerAdCredits: bannerAdCredits,
      scoutEmailCredits: scoutEmailCredits,
      newPrice: newPrice,
      vat: vat,
      discount: discount,
    };
    if (packageData?.packageValidityInMonths) {
      const end = addMonths(
        new Date(updatedStart),
        +packageData.packageValidityInMonths
      );

      updatedPackage.promoEndDate = end.toISOString();

      setValue("promoEndDate", format(end, "yyyy-MM-dd HH:mm"), {
        shouldValidate: true,
      });
      setValue("promoEndTime", timePart, { shouldValidate: true });
      updatedPackage.promoEndTime = format(end, "HH:mm");
    }

    // Sync form
    setValue("promoStartDate", format(updatedPromoStart, "yyyy-MM-dd HH:mm"), {
      shouldValidate: true,
    });
    setValue("promoStartTime", timePart, { shouldValidate: true });

    setPackageData(updatedPackage);
  };

  useEffect(() => {
    if (packageData) {
      setPackageData({
        specialCampaignId: packageData.specialCampaignId,
        packageValidityInMonths: packageData.packageValidityInMonths,
        promoTitle: packageData.promoTitle || "",
        promoStock: packageData.promoStock || "",
        purchaseLimit: packageData.purchaseLimit || 0,
        promoStartDate: packageData.promoStartDate || "",
        promoStartTime: packageData?.promoStartTime
          ? format(new Date(packageData.promoStartTime), "HH:mm")
          : "",
        promoEndTime: packageData?.promoEndTime
          ? format(new Date(packageData.promoEndTime), "HH:mm")
          : "",
        promoEndDate: packageData.promoEndDate || "",
        newPrice: packageData.newPrice || 0,
        jobAdCredits: packageData.jobAdCredits || 0,
        videoAdCredits: packageData.videoAdCredits || 0,
        bannerAdCredits: packageData.bannerAdCredits || 0,
        scoutEmailCredits: packageData.scoutEmailCredits || 0,
        originalPrice: packageData.originalPrice || 0,
        discount: packageData.discount || 0,
        vat: packageData.vat || 0,
        sellingPoints: packageData.sellingPoints || [],
      });
    }
  }, [packageData]);

  useEffect(() => {
    if (
      isPackageData?.sellingPoints &&
      Array.isArray(isPackageData.sellingPoints)
    ) {
      setInputs(isPackageData.sellingPoints);
    }
  }, [isPackageData]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!packageData) return;

    const updated = {
      ...packageData,
      packageValidityInMonths: getValues("packageValidityInMonths"),
      promoTitle: getValues("promoTitle"),
      promoStock: getValues("promoStock"),
      purchaseLimit: getValues("purchaseLimit"),
      promoStartDate: getValues("promoStartDate"),
      promoStartTime: getValues("promoStartTime"),
      promoEndDate: getValues("promoEndDate"),
      promoEndTime: getValues("promoEndTime"),
      newPrice: getValues("newPrice"),
      jobAdCredits: getValues("jobAdCredits"),
      videoAdCredits: getValues("videoAdCredits"),
      bannerAdCredits: getValues("bannerAdCredits"),
      scoutEmailCredits: getValues("scoutEmailCredits"),
      originalPrice: getValues("originalPrice"),
      discount: getValues("discount"),
      vat: getValues("vat"),
      sellingPoints: inputs.filter((s) => s.trim() !== ""),
    };

    // Helper to compare arrays (deep equality)
    const arraysEqual = (a: string[] = [], b: string[] = []) =>
      a.length === b.length && a.every((v, i) => v === b[i]);

    const noChanges =
      String(packageData.packageValidityInMonths) ===
        String(updated.packageValidityInMonths) &&
      String(packageData.promoTitle ?? "") ===
        String(updated.promoTitle ?? "") &&
      String(packageData.promoStock ?? "") ===
        String(updated.promoStock ?? "") &&
      String(packageData.purchaseLimit ?? "") ===
        String(updated.purchaseLimit ?? "") &&
      String(packageData.promoStartDate ?? "") ===
        String(updated.promoStartDate ?? "") &&
      String(packageData.promoStartTime ?? "") ===
        String(updated.promoStartTime ?? "") &&
      String(packageData.promoEndDate ?? "") ===
        String(updated.promoEndDate ?? "") &&
      String(packageData.promoEndTime ?? "") ===
        String(updated.promoEndTime ?? "") &&
      String(packageData.newPrice ?? "") === String(updated.newPrice ?? "") &&
      String(packageData.jobAdCredits ?? "") ===
        String(updated.jobAdCredits ?? "") &&
      String(packageData.videoAdCredits ?? "") ===
        String(updated.videoAdCredits ?? "") &&
      String(packageData.bannerAdCredits ?? "") ===
        String(updated.bannerAdCredits ?? "") &&
      String(packageData.scoutEmailCredits ?? "") ===
        String(updated.scoutEmailCredits ?? "") &&
      String(packageData.originalPrice ?? "") ===
        String(updated.originalPrice ?? "") &&
      String(packageData.discount ?? "") === String(updated.discount ?? "") &&
      String(packageData.vat ?? "") === String(updated.vat ?? "") &&
      arraysEqual(packageData.sellingPoints || [], updated.sellingPoints || []);

    if (noChanges) {
      toast.warning("No changes detected.");
      return;
    }
    setPackageData(updated);
    updateMutation.mutate(updated);
  };

  const addInput = () => {
    setInputs((prev) => [...prev, ""]);
  };

  const removeInput = (index: number) => {
    setInputs((prev) => prev.filter((_, i) => i !== index));
  };

  const updateInputValue = (index: number, value: string) => {
    const updatedInputs = [...inputs];
    updatedInputs[index] = value;
    setInputs(updatedInputs);
  };

  useEffect(() => {
    if (packageData?.sellingPoints) {
      setInputs(packageData.sellingPoints);
    }
  }, [packageData?.sellingPoints]);

  useEffect(() => {
    if (isPackageData.promoStock == "Unlimited") {
      setValue("purchaseLimit", 0);
      isPackageData.purchaseLimit = 0;
    }
  }, [isPackageData.promoStock, setValue]);

  useEffect(() => {
    if (!open) {
      reset();
    } else {
      fetchDataAndResetForm();
    }
  }, [open]);

  const fetchDataAndResetForm = async () => {
    const data = await packageData;
    reset(data);
  };

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Update Special Campaign
          </DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        {isPackageData != null && (
          <form className="shadow-md border rounded-lg dark:bg-[hsl(20_8%_12%)]">
            <CardContent className="p-4">
              <div>
                <label className="font-semibold">Promo Title</label>
                <div>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      {...register("promoTitle")}
                      placeholder="Enter Promo Title..."
                      onChange={(e) => {
                        handleChange(e);
                      }}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-x-2">
                  <div className="flex items-center gap-2 text-sm font-semibold border-2 border-gray-300 bg-white px-3 py-2 w-80 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                    <Newspaper className="w-5 h-5 text-gray-600" />
                    Job Ad Credits
                  </div>

                  <Input
                    type="text"
                    placeholder="00"
                    {...register("jobAdCredits", { valueAsNumber: true })}
                    value={jobAdCredits ?? ""}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, "");
                      setValue(
                        "jobAdCredits",
                        numericValue ? Number(numericValue) : 0
                      );
                      handleChange(e);
                    }}
                    min={1}
                    maxLength={7}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-x-2">
                  <div className="flex items-center gap-2 text-sm font-semibold border-2 border-gray-300 bg-white px-3 py-2 w-80 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                    <Binoculars className="w-5 h-5 text-gray-600" />
                    Scout Email Credits
                  </div>
                  <Input
                    type="text"
                    placeholder="00"
                    {...register("scoutEmailCredits", { valueAsNumber: true })}
                    value={scoutEmailCredits ?? ""}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, "");
                      setValue(
                        "scoutEmailCredits",
                        numericValue ? Number(numericValue) : 0
                      );
                      handleChange(e);
                    }}
                    min={1}
                    maxLength={7}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-x-2">
                  <div className="flex items-center gap-2 text-sm font-semibold border-2 border-gray-300 bg-white px-3 py-2 w-80 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                    <Video className="w-5 h-5 text-gray-600" />
                    Video Ad Credits
                  </div>
                  <Input
                    type="text"
                    placeholder="00"
                    {...register("videoAdCredits", { valueAsNumber: true })}
                    value={videoAdCredits ?? ""}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, "");
                      setValue(
                        "videoAdCredits",
                        numericValue ? Number(numericValue) : 0
                      );
                      handleChange(e);
                    }}
                    min={1}
                    maxLength={7}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-x-2">
                  <div className="flex items-center gap-2 text-sm font-semibold border-2 border-gray-300 bg-white px-3 py-2 w-80 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                    <Image className="w-5 h-5 text-gray-600" />
                    Banner Ad Credits
                  </div>
                  <Input
                    type="text"
                    placeholder="00"
                    {...register("bannerAdCredits", { valueAsNumber: true })}
                    value={bannerAdCredits ?? ""}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, "");
                      setValue(
                        "bannerAdCredits",
                        numericValue ? Number(numericValue) : 0
                      );
                      handleChange(e);
                    }}
                    min={1}
                    maxLength={7}
                  />
                </div>
              </div>
              <div>
                <div>
                  <label className="text-sm font-semibold">
                    Package Validity
                  </label>
                  <Select
                    name="packageValidityInMonths"
                    onValueChange={(value) => {
                      setValue("packageValidityInMonths", value, {
                        shouldValidate: true,
                      });
                      handleSelectChange("packageValidityInMonths", value);
                    }}
                    value={isPackageData.packageValidityInMonths?.toString()}
                  >
                    <div>
                      <SelectTrigger className="w-60 border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                        <SelectValue placeholder="Select Package Validity" />
                      </SelectTrigger>
                    </div>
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
                </div>
              </div>

              <div>
                <label className="font-semibold">Selling Point</label>
                <div className="grid grid-cols-1 gap-2 w-full">
                  {inputs.map((value, index) => (
                    <div key={index} className="flex space-x-2 w-full">
                      <Input
                        type="text"
                        placeholder="Enter selling point..."
                        value={value}
                        onChange={(e) =>
                          updateInputValue(index, e.target.value)
                        }
                      />
                      {index !== 0 && index === inputs.length - 1 && (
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
                <div className="flex justify-end w-full mt-2">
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
              </div>
              <Separator />
              <div>
                <h2 className="font-serif font-semibold mb-2">
                  Package Pricing
                </h2>
                <div className="flex">
                  <div className="flex flex-col gap-y-2 mr-1 w-full">
                    <div className="text-sm font-semibold">Original Price</div>
                    <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                      <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-2 text-sm text-muted-foreground">
                        ₱
                      </span>
                      <Input
                        type="text"
                        className="-me-px z-10 rounded-e-none ps-4 shadow-none"
                        placeholder="00"
                        {...register("originalPrice", { valueAsNumber: true })}
                        value={originalPrice ?? ""}
                        onChange={(e) => {
                          const numericValue = e.target.value.replace(
                            /\D/g,
                            ""
                          );
                          setValue(
                            "originalPrice",
                            numericValue ? Number(numericValue) : 0
                          );
                          handleChange(e);
                        }}
                        min={1}
                        maxLength={11}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-y-2 mr-1 w-full">
                    <label className="text-sm font-semibold">Discount</label>
                    <div className="w-full">
                      <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                        <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground"></span>
                        <Input
                          type="text"
                          name="discount"
                          inputMode="numeric"
                          pattern="\d{1,3}"
                          maxLength={3}
                          placeholder="00"
                          value={isPackageData.discount}
                          onChange={(e) => {
                            const numericValue = e.target.value.replace(
                              /\D/g,
                              ""
                            );
                            setValue(
                              "originalPrice",
                              numericValue ? Number(numericValue) : 0
                            );
                            const value = e.target.value;
                            if (/^\d{0,3}$/.test(value)) {
                              handleChange(e);
                            }
                          }}
                        />

                        <span className="inline-flex items-center border border-input bg-gray-200 px-1 text-xs text-muted-foreground dark:bg-[hsl(20_8%_12%)]">
                          %OFF
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className=" items-center gap-x-2 mr-1 w-full">
                    <div className="flex flex-col gap-y-2">
                      <div className="text-sm font-semibold">New Price</div>
                      <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                        <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                          ₱
                        </span>
                        <Input
                          className="-me-px z-10 rounded-e-none ps-6 shadow-none"
                          type="text"
                          name="newPrice"
                          value={formatNumber(isPackageData.newPrice)}
                          onChange={handleChange}
                          readOnly
                        />
                      </div>
                    </div>
                  </div>
                  <div className=" items-center gap-x-1 mr-1 w-full">
                    <div className="flex flex-col gap-y-2">
                      <label className="text-sm font-semibold">VAT%</label>
                      <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                        <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground"></span>
                        <Input
                          className="-me-px z-10 rounded-e-none ps-6 shadow-none"
                          placeholder="00"
                          type="number"
                          name="vat"
                          maxLength={3}
                          value={formatNumber(isPackageData.vat)}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <h2 className="font-serif font-semibold mb-2">
                  Promotion Stock
                </h2>
                <div className="flex">
                  <div className="w-full items-center gap-x-2 mr-1">
                    <div className="flex flex-col gap-y-1">
                      <label className="text-sm font-semibold">
                        Purchase Limit
                      </label>
                      <Select
                        name="promoStock"
                        onValueChange={(value) => {
                          setValue("promoStock", value, {
                            shouldValidate: true,
                          });
                          handleSelectChange("promoStock", value);
                        }}
                        value={isPackageData.promoStock?.toString()}
                      >
                        <div>
                          <SelectTrigger className="w-full border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                            <SelectValue placeholder="Select Promotion Stock" />
                          </SelectTrigger>
                        </div>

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
                    </div>
                  </div>
                  <div className="w-full">
                    <div className="items-center">
                      <div className="flex flex-col gap-y-1">
                        <label className="text-sm font-semibold">
                          Set Limit
                        </label>
                        <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                          <Input
                            className="w-full -me-px z-10 rounded-e-none ps-6 shadow-none"
                            type="text"
                            min={isUnlimited ? 0 : 1}
                            name="purchaseLimit"
                            value={purchaseLimit ?? ""}
                            maxLength={7}
                            disabled={promoStock === "Unlimited"}
                            onInput={(e) => {
                              e.currentTarget.value =
                                e.currentTarget.value.replace(/\D/g, "");
                            }}
                            onChange={(e) => {
                              const numericValue = e.target.value.replace(
                                /\D/g,
                                ""
                              );
                              setValue(
                                "purchaseLimit",
                                numericValue ? Number(numericValue) : 0
                              );
                              handleChange(e);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <div className="flex items-center gap-x-2">
                  <label
                    htmlFor="reflect-to-client"
                    className="flex items-center space-x-2 pt-1 italic"
                  >
                    To reflect it right away [Client Module]
                  </label>
                  <Switch
                    id="reflect-to-client"
                    onClick={handleReflectToClient}
                  />
                </div>
              </div>
              <div>
                <h2 className="font-serif font-semibold mb-2">
                  Posting Schedule
                </h2>
                <div className="flex">
                  <div className="w-full items-center gap-x-2 mr-1">
                    <label>Start Date</label>
                    <Input
                      type="date"
                      name="promoStartDate"
                      className="block  dark:[color-scheme:dark]"
                      value={
                        isPackageData.promoStartDate
                          ? format(
                              new Date(isPackageData.promoStartDate),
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
                    />
                  </div>
                  <div className="w-full items-center gap-x-2 mr-1">
                    <label>Time</label>
                    <Input
                      type="time"
                      name="promoStartTime"
                      className="block  dark:[color-scheme:dark]"
                      value={
                        isPackageData.promoStartDate
                          ? format(
                              new Date(isPackageData.promoStartDate),
                              "HH:mm"
                            )
                          : ""
                      }
                      onChange={(e) => {
                        handleChange(e);
                        setValue("promoStartTime", e.target.value, {
                          shouldValidate: true,
                        });
                      }}
                    />
                  </div>
                </div>
                <div className="flex">
                  <div className="w-full items-center gap-x-2 mr-1">
                    <label>End Date</label>
                    <Input
                      type="date"
                      name="promoEndDate"
                      className="block  dark:[color-scheme:dark]"
                      value={
                        isPackageData.promoEndDate
                          ? format(
                              new Date(isPackageData.promoEndDate),
                              "yyyy-MM-dd"
                            )
                          : ""
                      }
                      onChange={handleChange}
                    />
                  </div>
                  <div className="w-full items-center gap-x-2 mr-1">
                    <label>Time</label>
                    <Input
                      type="time"
                      name="promoEndTime"
                      className="block  dark:[color-scheme:dark]"
                      value={
                        isPackageData.promoEndDate
                          ? format(
                              new Date(isPackageData.promoEndDate),
                              "HH:mm"
                            )
                          : ""
                      }
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <CardFooter className="relative h-10">
                  <Button
                    className="absolute bottom-0 right-1 top-3 mb-2"
                    variant="default"
                    onClick={onSubmit}
                    disabled={updateMutation.status === "pending"}
                  >
                    {updateMutation.status === "pending" ? "Saving..." : "Save"}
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

export default UpdateSpecialCampaignDialog;
