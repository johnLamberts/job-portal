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
  IPackage,
  ReactivateSpecialCampaign,
} from "@/models/adminModels/ISpecialCampaign";
import { reactivateSpecialCampaign } from "@/services/admin/SpecialCampaign/Special-Campaign-service";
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
import { toast } from "sonner";
import { z } from "zod";

type ReactivateCampaignDialogProps = {
  open: boolean;
  isOpen: (open: boolean) => void;
  packageData: IPackage | undefined;
};

const ReactivateSpecialCampaignSchema = z.object({
  specialCampaignId: z.number(),
  packageValidityInMonths: z.string().min(1, "Package Validity is required."),
  promoStartDate: z.string().min(1, "*Promo Start Date is required."),
  promoStartTime: z.string().min(1, "*Promo Start Time is required."),
  promoEndDate: z.string().min(1, "*Promo End Date is required."),
  promoEndTime: z.string().min(1, "*Promo End Time is required."),
});

const ReactivateCampaignDialog = ({
  open,
  isOpen,
  packageData,
}: ReactivateCampaignDialogProps) => {
  const [inputs, setInputs] = useState<string[]>([""]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isReflectToClient, setIsReflectToClient] = useState<boolean>(false);
  const [dateTime, setDateTime] = useState(new Date());
  const [isPackageData, setPackageData] = useState<ReactivateSpecialCampaign>({
    specialCampaignId: 0,
    promoStartDate: "",
    promoStartTime: "",
    promoEndDate: "",
    promoEndTime: "",
    packageValidityInMonths: "",
  });

  useEffect(() => {
    if (packageData) {
      // setPackageData({
      //   specialCampaignId: packageData.specialCampaignId,
      //   promoStartDate: packageData.promoStartDate ?? "",
      //   promoStartTime: packageData.promoStartTime
      //     ? format(new Date(packageData.promoStartTime), "HH:mm:ss")
      //     : "",
      //   promoEndTime: packageData?.promoEndTime
      //     ? format(new Date(packageData.promoEndTime), "HH:mm:ss")
      //     : "",
      //   promoEndDate: packageData?.promoEndDate ?? "",
      //   packageValidityInMonths: packageData?.packageValidityInMonths ?? "",
      // });
      setPackageData({
        specialCampaignId: packageData.specialCampaignId,
        promoStartDate: "",
        promoStartTime: "",
        promoEndTime: "",
        promoEndDate: "",
        packageValidityInMonths: packageData?.packageValidityInMonths ?? "",
      });
    }
  }, [packageData]);

  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: reactivateSpecialCampaign,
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
    },
    onError: (error: Error) => {
      console.error("Error updating campaign:", error);
      toast.error("An error occurred. Please try again.");
      toast.dismiss("Update-special-campaign");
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

      if (isDateField || isTimeField) {
        const isStart = name.includes("Start");

        const dateKey = isStart ? "promoStartDate" : "promoEndDate";
        const timeKey = isStart ? "promoStartTime" : "promoEndTime";

        const currentDateTime = new Date(
          prev[dateKey] || new Date().toISOString()
        );
        let updatedDateTime = new Date(currentDateTime);

        if (isDateField) {
          const [year, month, day] = value.split("-").map(Number);
          updatedDateTime.setFullYear(year);
          updatedDateTime.setMonth(month - 1);
          updatedDateTime.setDate(day);
        } else {
          const [hour, minute, second] = value.split(":").map(Number);
          updatedDateTime.setHours(hour);
          updatedDateTime.setMinutes(minute);
          updatedDateTime.setSeconds(second ?? 0);
        }

        updatedData[dateKey] = format(updatedDateTime, "yyyy-MM-dd HH:mm:ss");
        updatedData[timeKey] = format(updatedDateTime, "HH:mm:ss");
      }

      return updatedData;
    });
  };

  const handleReflectToClient = () => {
    const newState = !isReflectToClient;
    setIsReflectToClient(newState);

    if (newState) {
      const now = new Date();
      setPackageData((prevData) => ({
        ...prevData,
        promoStartTime: format(now, "HH:mm"),
        promoStartDate: format(now, "yyyy-MM-dd HH:mm"),
        promoEndTime: format(now, "HH:mm"),
      }));
    } else {
      const defaultdate = packageData?.promoStartDate || "";
      setPackageData((prevData) => ({
        ...prevData,
        promoStartDate: format(defaultdate, "yyyy-MM-dd HH:mm"),
        promoEndTime: format(isPackageData.promoEndDate, "HH:mm"),
      }));
    }
    setFormErrors({});
  };

  useEffect(() => {
    if (
      packageData?.sellingPoints &&
      Array.isArray(packageData.sellingPoints)
    ) {
      setInputs(packageData.sellingPoints);
    }
  }, [packageData]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setDateTime(new Date("yyyy-MM-dd HH:mm"));
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = ReactivateSpecialCampaignSchema.safeParse(isPackageData);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];
        if (typeof fieldName === "string")
          fieldErrors[fieldName] = issue.message;
      });
      console.log(isPackageData, "Wrong Move Buddy!");
      setFormErrors(fieldErrors);
      return;
    }

    setFormErrors({});

    if (new Date(isPackageData.promoStartDate) < dateTime) {
      toast.error(
        "An error occurred. Please make sure to update the start date."
      );
      return false;
    }

    const mergedData: ReactivateSpecialCampaign = {
      ...packageData!, // keep existing fields (title, price, etc.)
      ...isPackageData, // override only the ones the user changed
      specialCampaignId: packageData?.specialCampaignId ?? 0,
    };

    updateMutation.mutate(mergedData);
  };

  useEffect(() => {
    if (
      isPackageData.packageValidityInMonths &&
      isPackageData.promoStartDate &&
      isPackageData.promoStartTime
    ) {
      try {
        const startDate = parseISO(isPackageData.promoStartDate);
        const endDate = addMonths(
          startDate,
          parseInt(isPackageData.packageValidityInMonths)
        );

        setPackageData((prev) => ({
          ...prev,
          promoEndDate: format(endDate, "yyyy-MM-dd HH:mm"),
        }));
        isPackageData.promoEndDate = format(endDate, "yyyy-MM-dd HH:mm");
        isPackageData.promoEndTime = format(
          isPackageData.promoStartDate,
          "HH:mm"
        );
      } catch (err) {
        console.error("Invalid date/time format", err);
      }
    }
  }, [
    isPackageData.packageValidityInMonths,
    isPackageData.promoStartDate,
    isPackageData.promoStartTime,
  ]);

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

  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Re-Activate Special Campaign
          </DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        {isPackageData != null && (
          <form
            className="shadow-md border rounded-lg dark:bg-[hsl(20_8%_12%)]"
            onSubmit={onSubmit}
          >
            <CardContent className="p-4">
              <div>
                <label className="font-semibold">Promo Title</label>
                <div>
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      name="promoTitle"
                      placeholder="Enter Promo Title..."
                      value={packageData?.promoTitle?.toString()}
                      className="flex-1"
                      readOnly
                    />
                  </div>
                </div>
                <div className="flex items-center gap-x-2">
                  <div className="flex items-center gap-2 text-sm font-semibold border-2 border-gray-300 bg-white px-3 py-2 w-80 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                    <Newspaper className="w-5 h-5 text-gray-600" />
                    Job Ad Credits
                  </div>
                  <Input
                    type="number"
                    placeholder="00"
                    name="jobAdCredits"
                    value={packageData?.jobAdCredits}
                    readOnly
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
                    type="number"
                    placeholder="00"
                    name="scoutEmailCredits"
                    value={packageData?.scoutEmailCredits}
                    readOnly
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
                    type="number"
                    placeholder="00"
                    name="videoAdCredits"
                    value={packageData?.videoAdCredits}
                    readOnly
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
                    type="number"
                    placeholder="00"
                    name="bannerAdCredits"
                    value={packageData?.bannerAdCredits}
                    readOnly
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
                    value={packageData?.packageValidityInMonths?.toString()}
                    disabled
                  >
                    <div>
                      <SelectTrigger className="w-60 border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                        <SelectValue placeholder="Select Package Validity" />
                      </SelectTrigger>
                    </div>
                    <SelectContent>
                      <SelectItem value="1">1 Month</SelectItem>
                      <SelectItem value="3">3 Months</SelectItem>
                      <SelectItem value="6">6 Months</SelectItem>
                      <SelectItem value="9">9 Months</SelectItem>
                      <SelectItem value="12">12 Months</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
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
                          readOnly
                        />
                        {index !== 0 && index === inputs.length - 1 && (
                          <Button
                            onClick={() => removeInput(index)}
                            variant="destructive"
                            disabled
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
                      disabled
                    >
                      <CirclePlus /> Add Selling Point
                    </Button>
                  </div>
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
                      <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground">
                        ₱
                      </span>
                      <Input
                        className="-me-px z-10 rounded-e-none ps-6 shadow-none"
                        placeholder="0.00"
                        name="originalPrice"
                        type="number"
                        value={packageData?.originalPrice}
                        readOnly
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-y-2 mr-1 w-full">
                    <label className="text-sm font-semibold">Discount</label>
                    <div className="w-full">
                      <div className="relative flex rounded-lg shadow-sm shadow-black/5">
                        <span className="pointer-events-none z-20 absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-sm text-muted-foreground"></span>
                        <Input
                          className="-me-px z-10 rounded-e-none ps-6 shadow-none"
                          placeholder="00"
                          type="number"
                          name="discount"
                          value={packageData?.discount}
                          readOnly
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
                          type="number"
                          name="newPrice"
                          value={packageData?.newPrice}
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
                          value={packageData?.vat}
                          readOnly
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
                        value={packageData?.promoStock?.toString()}
                        disabled
                      >
                        <div>
                          <SelectTrigger className="w-full border-2 border-gray-300 bg-white px-3 py-2 dark:bg-[hsl(20_8%_12%)] dark:border-inherit">
                            <SelectValue placeholder="Select Promotion Stock" />
                          </SelectTrigger>
                        </div>

                        <SelectContent>
                          <SelectItem value="Limited">Limited</SelectItem>
                          <SelectItem value="Unlimited">Unlimited</SelectItem>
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
                            type="number"
                            name="purchaseLimit"
                            value={packageData?.purchaseLimit}
                            disabled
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
                    <label
                      className={
                        formErrors.promoStartDate ? "text-red-500" : ""
                      }
                    >
                      {formErrors.promoStartDate ? "*Start Date" : "Start Date"}
                    </label>
                    <Input
                      type="date"
                      name="promoStartDate"
                      className="block dark:[color-scheme:dark]"
                      value={
                        isPackageData.promoStartDate
                          ? format(
                              new Date(isPackageData.promoStartDate),
                              "yyyy-MM-dd"
                            )
                          : ""
                      }
                      onChange={handleChange}
                    />
                  </div>
                  <div className="w-full items-center gap-x-2 mr-1">
                    <label
                      className={
                        formErrors.promoStartTime ? "text-red-500" : ""
                      }
                    >
                      {formErrors.promoStartTime ? "*Time" : "Time"}
                    </label>
                    <Input
                      type="time"
                      name="promoStartTime"
                      className="block dark:[color-scheme:dark]"
                      value={
                        isPackageData.promoStartDate
                          ? format(
                              new Date(isPackageData.promoStartDate),
                              "HH:mm"
                            )
                          : ""
                      }
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="flex">
                  <div className="w-full items-center gap-x-2 mr-1">
                    <label
                      className={formErrors.promoEndDate ? "text-red-500" : ""}
                    >
                      {formErrors.promoEndDate ? "*End Date" : "End Date"}
                    </label>
                    <Input
                      type="date"
                      name="promoEndDate"
                      className="block dark:[color-scheme:dark]"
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
                    <label
                      className={formErrors.promoEndTime ? "text-red-500" : ""}
                    >
                      {formErrors.promoEndTime ? "*Time" : "Time"}
                    </label>

                    <Input
                      type="time"
                      name="promoEndTime"
                      className="block dark:[color-scheme:dark]"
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
                    type="submit"
                    className="absolute bottom-0 right-1 top-3"
                    variant="default"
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

export default ReactivateCampaignDialog;
function setDateTime(arg0: Date) {
  throw new Error("Function not implemented.");
}
