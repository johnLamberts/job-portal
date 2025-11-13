import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  ISinglePurchase,
  ISinglePurchaseResponse,
} from "@/models/adminModels/ISinglePurchase";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { _adminSinglePurchase } from "@/services/admin/SinglePurchase/SinglePurchaseService";
import { toast } from "sonner";

interface SinglePurchaseDetails {
  id: number;
  name: string;
  pricePeradCreditss: number;
  pricePerScoutEmailCredits: number;
  pricePerBannerAdCredits: number;
  pricePerVideoAdCredits: number;
}

interface UpdateSinglePurchaseDetailsDialog {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  singlePurchaseInfo: ISinglePurchaseResponse | null;
  onRemove: () => void;
}

const UpdateSinglePurchaseDetails = ({
  isOpen,
  onOpenChange,
  singlePurchaseInfo,
  onRemove,
}: UpdateSinglePurchaseDetailsDialog) => {
  const [id, setId] = useState(0);
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [enabled, setEnabled] = useState(false);
  const [adCredits, setCredits] = useState(0);
  const [validity, setValidity] = useState(0);
  const [price, setPrice] = useState(0);
  const [vat, setVAT] = useState(0);
  const [sellingPoints, setSellingPoints] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (singlePurchaseInfo?.sellingPoints) {
      // Extract the necessary string property from ISinglePurchaseSellingPointsResponse[]
      const points = singlePurchaseInfo.sellingPoints.map(
        (point) => point.sellingPointsDesc || ""
      ); // Replace 'name' with the correct property
      setSellingPoints(points);
    }
  }, [singlePurchaseInfo]);

  useEffect(() => {
    if (!isOpen) {
      setSellingPoints([]); // Reset to the default state
      setDate("");
      setErrors({});
    }
    if (singlePurchaseInfo) {
      setId(singlePurchaseInfo.singlePurchaseId);
      setDate(
        singlePurchaseInfo.schedulePlanToUpdate
          ? new Date(singlePurchaseInfo.schedulePlanToUpdate)
              .toISOString()
              .split("T")[0]
          : ""
      );
      setTime(
        singlePurchaseInfo.schedulePlanToUpdate
          ? new Date(singlePurchaseInfo.schedulePlanToUpdate)
              .toLocaleTimeString("en-US", { hour12: false })
              .slice(0, 5)
          : ""
      );
      setEnabled(singlePurchaseInfo.reflectToClient);
      setCredits(singlePurchaseInfo.featureCredits);
      setValidity(singlePurchaseInfo.validityInMonths);
      setPrice(singlePurchaseInfo.price || 0);
      setVAT(singlePurchaseInfo.vat || 0);
      setSellingPoints(
        singlePurchaseInfo.sellingPoints?.map(
          (point) => point.sellingPointsDesc
        ) || []
      );
    }
  }, [singlePurchaseInfo, isOpen]);

  const handleSellingPointChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const updatedSellingPoints = [...sellingPoints];
    updatedSellingPoints[index] = e.target.value.trim();
    setSellingPoints(updatedSellingPoints);
  };

  const addSellingPoint = () => {
    setSellingPoints([...sellingPoints, ""]);
  };

  const removeSellingPoint = (index: number) => {
    setSellingPoints(sellingPoints.filter((_, i) => i !== index));
  };

  // const handleCreateSinglePurchase = () => {
  //   if (validate()) {
  //     const updateSinglePurchase: ISinglePurchase = {
  //       SinglePurchaseId: id ?? 0,
  //       FeatureType: singlePurchaseInfo?.featureType || "",
  //       ValidityInMonths: validity ?? 0,
  //       FeatureCredits: adCredits ?? 0,
  //       Price: price ?? 0,
  //       VAT: vat ?? 0,
  //       ReflectToClient: enabled ?? false,
  //       SchedulePlanToUpdate: new Date(`${date}T${time}:00`).toLocaleString(),
  //       SellingPoints: sellingPoints
  //         .filter((point) => point !== null)
  //         .map((point) => ({
  //           SinglePurchaseMasterId: 0,
  //           SellingPointsDescription: point,
  //           isDeleted: false,
  //         })),
  //     };
  //     //console.table(updateSinglePurchase);
  //     mutation.mutate(updateSinglePurchase);
  //   }
  // };

  const handleCreateSinglePurchase = () => {
    if (!validate()) return;

    const moduleType = singlePurchaseInfo?.featureType;
    const isReflectRightAway = singlePurchaseInfo?.reflectToClient;
    // Prepare the current state as an object
    const currentData = {
      FeatureCredits: adCredits,
      ValidityInMonths: validity,
      Price: price,
      VAT: vat,
      ReflectToClient: enabled,
      SchedulePlanToUpdate: new Date(`${date}T${time}:00`).toISOString(),
      SellingPoints: sellingPoints.map((point) => point.trim()),
    };

    // Prepare the original data for comparison
    const originalData = singlePurchaseInfo
      ? {
          FeatureCredits: singlePurchaseInfo.featureCredits,
          ValidityInMonths: singlePurchaseInfo.validityInMonths,
          Price: singlePurchaseInfo.price,
          VAT: singlePurchaseInfo.vat,
          ReflectToClient: singlePurchaseInfo.reflectToClient,
          SchedulePlanToUpdate: singlePurchaseInfo.schedulePlanToUpdate
            ? new Date(singlePurchaseInfo.schedulePlanToUpdate).toISOString()
            : "",
          SellingPoints:
            singlePurchaseInfo.sellingPoints?.map(
              (point) => point.sellingPointsDesc
            ) || [],
        }
      : null;
    let isUnchanged = false;
    // Compare current and original data
    if (originalData) {
      // Base comparison function
      const baseComparison =
        currentData.FeatureCredits === originalData.FeatureCredits &&
        currentData.ValidityInMonths === originalData.ValidityInMonths &&
        currentData.Price === originalData.Price &&
        currentData.VAT === originalData.VAT &&
        currentData.ReflectToClient === originalData.ReflectToClient &&
        JSON.stringify(currentData.SellingPoints) ===
          JSON.stringify(originalData.SellingPoints);

      if (isReflectRightAway) {
        isUnchanged = baseComparison;
      } else {
        isUnchanged =
          baseComparison &&
          currentData.SchedulePlanToUpdate ===
            originalData.SchedulePlanToUpdate;
      }
    }

    console.log("Current Data:", currentData);
    console.log("Original Data:", originalData);

    if (isUnchanged) {
      toast.warning("No changes detected.");
      return;
    }

    // If changes exist, continue with the mutation
    const updateSinglePurchase: ISinglePurchase = {
      SinglePurchaseId: id ?? 0,
      FeatureType: moduleType ?? "",
      ValidityInMonths: validity ?? 0,
      FeatureCredits: adCredits ?? 0,
      Price: price ?? 0,
      VAT: vat ?? 0,
      ReflectToClient: enabled ?? false,
      SchedulePlanToUpdate: new Date(`${date}T${time}:00`).toLocaleString(),
      SellingPoints: sellingPoints
        .filter((point) => point !== null)
        .map((point) => ({
          SinglePurchaseMasterId: 0,
          SellingPointsDescription: point,
          isDeleted: false,
        })),
    };

    mutation.mutate(updateSinglePurchase);
  };

  const mutation = useMutation({
    mutationFn: _adminSinglePurchase.updateSinglePurchase,
    onMutate: () => {
      toast.loading("Updating single purchase...", {
        id: "Update-single-purchase",
      });
    },
    onSuccess: async (response) => {
      toast.dismiss("Update-single-purchase");
      toast.success(response.message);
      onRemove();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.dismiss("Update-single-purchase");
      console.log(error);
      if (error.message) {
        toast.error(`Error occurred: ${error.message}`);
        return;
      } else {
        toast.error(`Error occurred: ${error.response.data}`);
        return;
      }
    },
  });

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    console.log(adCredits, "yowwwwwwwwwwwwwww");
    // adCredits validation (required, positive number, max length 11)
    if (adCredits === null || isNaN(adCredits)) {
      newErrors.adCredits = `${module} Credit is required and must be a number.`;
    } else if (adCredits <= 0) {
      newErrors.adCredits = `${module} Credit must be greater than zero.`;
    } else if (adCredits.toString().length > 11) {
      newErrors.adCredits = `${module} Credit cannot exceed 11 digits.`;
    }

    // Selling Points validation: required, max length 100
    sellingPoints.forEach((point, index) => {
      if (!point || point.trim() === "") {
        newErrors[`sellingPoint-${index}`] = "Selling Point cannot be empty.";
      } else if (point.length > 100) {
        newErrors[`sellingPoint-${index}`] =
          "Selling Point cannot exceed 100 characters.";
      }
    });

    // Validity validation (required)
    if (validity === null || isNaN(validity)) {
      newErrors.validity = "Please select Package Validity.";
    }

    // Price validation (required, positive number, max length 15)
    if (price === null || isNaN(price)) {
      newErrors.price = "Price is required and must be a number.";
    } else if (price <= 0) {
      newErrors.price = "Price must be greater than zero.";
    } else if (price.toString().length > 15) {
      newErrors.price = "Price cannot exceed 15 digits.";
    }

    // VAT validation (required, 0-100)
    if (vat === null || isNaN(vat)) {
      newErrors.vat = "VAT is required and must be a number.";
    } else if (vat < 0 || vat > 100) {
      newErrors.vat = "VAT must be between 0 and 100.";
    }

    // Schedule Plan Date and Time validation only if enabled is false
    if (!enabled) {
      if (!date) {
        newErrors.date =
          "Schedule Plan Date is required unless 'reflect right away' is enabled.";
      }
      if (!time) {
        newErrors.time =
          "Schedule Plan Time is required unless 'reflect right away' is enabled.";
      }
    }

    setErrors(newErrors);

    // Return true if no errors
    return Object.keys(newErrors).length === 0;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent dark:bg-[hsl(20_8%_12%)]">
        <DialogTitle>
          Update Single Purchase {singlePurchaseInfo?.featureType} Bundle
        </DialogTitle>

        <div className="flex-col hidden">
          <Label
            htmlFor="subject"
            className="text-sm font-medium text-muted-foreground"
          >
            Id
          </Label>
          <Input
            id="name"
            type="number"
            value={id}
            onChange={(e) => setId(parseInt(e.target.value))}
          />
        </div>
        <div className="flex flex-col">
          <Label
            htmlFor="subject"
            className="text-sm font-medium text-muted-foreground"
          >
            {singlePurchaseInfo?.featureType} Credit
          </Label>
          <Input
            id="name"
            type="number"
            value={adCredits}
            maxLength={11}
            onInput={(e) => {
              const target = e.target as HTMLInputElement;
              if (target.value.length > 11) {
                target.value = target.value.slice(0, 11);
              }
            }}
            onChange={(e) => setCredits(parseInt(e.target.value))}
            aria-invalid={!!errors.adCredits}
            aria-describedby="adCredits-error"
          />
          {errors.adCredits && (
            <p id="adCredits-error" className="text-red-600 text-sm">
              {errors.adCredits}
            </p>
          )}
        </div>
        <div className="flex flex-col">
          <Label
            htmlFor="selling-points"
            className="text-sm font-medium text-muted-foreground"
          >
            Selling Points:
          </Label>
          {sellingPoints.map((point, index) => (
            <div key={index} className="flex items-center gap-2 mb-2">
              <Input
                id={`selling-point-${index}`}
                type="text"
                maxLength={100}
                onInput={(e) => {
                  const target = e.target as HTMLInputElement;
                  if (target.value.length > 100) {
                    target.value = target.value.slice(0, 100);
                  }
                }}
                value={point} // Since we extracted only strings, no need for null checks
                onChange={(e) => handleSellingPointChange(e, index)}
                className="flex-1"
                aria-invalid={!!errors[`sellingPoint-${index}`]}
                aria-describedby={`sellingPoint-error-${index}`}
              />

              {index > 0 && ( // Only show trash button for added inputs
                <Button
                  variant="destructive"
                  size="icon"
                  className="p-1"
                  onClick={() => removeSellingPoint(index)}
                >
                  <Trash size={16} />
                </Button>
              )}
              {errors[`sellingPoint-${index}`] && (
                <p
                  id={`sellingPoint-error-${index}`}
                  className="text-red-600 text-sm ml-1"
                >
                  {errors[`sellingPoint-${index}`]}
                </p>
              )}
            </div>
          ))}
          <div className="flex justify-end mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={addSellingPoint}
              className="dark:bg-[hsl(20_8%_12%)]"
            >
              <PlusCircle className="mr-2" /> Add Selling Point
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col">
            <Label
              htmlFor="category"
              className="text-sm font-medium text-muted-foreground"
            >
              Package Validity
            </Label>
            <Select
              value={validity?.toString()}
              onValueChange={(value) => setValidity(parseInt(value))}
              aria-invalid={!!errors.validity}
              aria-describedby="validity-error"
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Validity" />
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
            {errors.validity && (
              <p id="validity-error" className="text-red-600 text-sm">
                {errors.validity}
              </p>
            )}
          </div>
          <div className="flex flex-col md:col-span-1">
            <Label
              htmlFor="description"
              className="text-sm font-medium text-muted-foreground"
            >
              Price
            </Label>
            <Input
              id="price"
              type="number"
              className="w-48"
              value={price}
              onChange={(e) => setPrice(parseInt(e.target.value))}
              maxLength={15}
              onInput={(e) => {
                const target = e.target as HTMLInputElement;
                if (target.value.length > 15) {
                  target.value = target.value.slice(0, 15);
                }
              }}
              aria-invalid={!!errors.price}
              aria-describedby="price-error"
            />
            {errors.price && (
              <p id="price-error" className="text-red-600 text-sm">
                {errors.price}
              </p>
            )}
          </div>
          <div className="flex flex-col md:col-span-1 items-end">
            <Label
              htmlFor="price"
              className="text-sm font-medium text-muted-foreground"
            >
              VAT%
            </Label>
            <Input
              id="vat"
              type="number"
              className="w-24"
              value={vat}
              onChange={(e) => setVAT(parseInt(e.target.value))}
              maxLength={11}
              onInput={(e) => {
                const target = e.target as HTMLInputElement;
                if (target.value.length > 11) {
                  target.value = target.value.slice(0, 11);
                }
              }}
              aria-invalid={!!errors.vat}
              aria-describedby="vat-error"
            />
            {errors.vat && (
              <p id="vat-error" className="text-red-600 text-sm">
                {errors.vat}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="schedule-plan-switch"
            checked={enabled}
            onCheckedChange={(checked) => setEnabled(checked)}
          />
          <Label
            htmlFor="schedule-plan-switch"
            className="text-sm font-medium text-muted-foreground"
          >
            To reflect it right away [Client Module]
          </Label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div className="flex flex-col">
            <Label
              htmlFor="start_date"
              className="text-sm font-medium text-muted-foreground"
            >
              Schedule Plan Date
            </Label>
            <Input
              type="date"
              className="display dark:[color-scheme:dark]"
              style={{ display: "block" }}
              id="start_date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={enabled ? true : false}
              aria-invalid={!!errors.date}
              aria-describedby="date-error"
            />
            {errors.date && (
              <p id="date-error" className="text-red-600 text-sm">
                {errors.date}
              </p>
            )}
          </div>
          <div className="flex flex-col">
            <Label
              htmlFor="time"
              className="text-sm font-medium text-muted-foreground"
            >
              Time
            </Label>
            <Input
              type="time"
              className="display dark:[color-scheme:dark]"
              style={{ display: "block" }}
              id="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              disabled={enabled ? true : false}
              aria-invalid={!!errors.time}
              aria-describedby="time-error"
            />
            {errors.time && (
              <p id="time-error" className="text-red-600 text-sm">
                {errors.time}
              </p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="default"
            onClick={() => {
              handleCreateSinglePurchase();
            }}
            disabled={mutation?.status === "pending"}
          >
            {mutation?.status === "pending" ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateSinglePurchaseDetails;
