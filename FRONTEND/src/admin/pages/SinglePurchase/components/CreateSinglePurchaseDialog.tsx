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
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { ISinglePurchase } from "@/models/adminModels/ISinglePurchase";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { _adminSinglePurchase } from "@/services/admin/SinglePurchase/SinglePurchaseService";
import { toast } from "sonner";

interface CreateSinglePurchaseDialog {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  module: string;
  onRemove: () => void;
}

const CreateSinglePurchaseDialog = ({
  isOpen,
  onOpenChange,
  module,
  onRemove,
}: CreateSinglePurchaseDialog) => {
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [enabled, setEnabled] = useState(false);
  const [jobAdCredit, setjobAdCredit] = useState(0);
  const [validity, setValidity] = useState(0);
  const [price, setPrice] = useState(0);
  const [vat, setVAT] = useState(0);
  const [sellingPoints, setSellingPoints] = useState<(string | null)[]>([null]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const handleSellingPointChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const updatedSellingPoints = [...sellingPoints];
    updatedSellingPoints[index] =
      e.target.value.trim() === "" ? null : e.target.value;
    setSellingPoints(updatedSellingPoints);
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    // jobAdCredit validation (required, positive number, max length 11)
    if (jobAdCredit === null || isNaN(jobAdCredit)) {
      newErrors.jobAdCredit = `${module} Credit is required and must be a number.`;
    } else if (jobAdCredit <= 0) {
      newErrors.jobAdCredit = `${module} Credit must be greater than zero.`;
    } else if (jobAdCredit.toString().length > 11) {
      newErrors.jobAdCredit = `${module} Credit cannot exceed 11 digits.`;
    }

    // Selling Points validation: required, max length 100
    // sellingPoints.forEach((point, index) => {
    //     if (!point || point.trim() === "") {
    //         newErrors[`sellingPoint-${index}`] = "Selling Point cannot be empty.";
    //     } else if (point.length > 100) {
    //         newErrors[`sellingPoint-${index}`] = "Selling Point cannot exceed 100 characters.";
    //     }
    // });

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

  const addSellingPoint = () => {
    setSellingPoints([...sellingPoints, null]);
  };

  const removeSellingPoint = (index: number) => {
    setSellingPoints(sellingPoints.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (!isOpen) {
      setSellingPoints([null]); // Reset to the default state
      setDate("");
      setErrors({});
    }
  }, [isOpen]);

  const handleCreateSinglePurchase = () => {
    if (validate()) {
      const newSinglePurchase: ISinglePurchase = {
        SinglePurchaseId: 0,
        FeatureType: module,
        ValidityInMonths: validity,
        FeatureCredits: jobAdCredit,
        Price: price,
        VAT: vat,
        ReflectToClient: enabled,
        SchedulePlanToUpdate: new Date(`${date}T${time}:00`).toLocaleString(),
        SellingPoints: sellingPoints
          .filter((point) => point !== null)
          .map((point) => ({
            SinglePurchaseMasterId: 0,
            SellingPointsDescription: point,
            isDeleted: false,
          })),
      };
      mutation.mutate(newSinglePurchase);
    }
  };
  console.log(
    new Date(`${date} ${time}:00`).toLocaleString(),
    date,
    time,
    "This is the schedule date and time to be posted"
  );
  const mutation = useMutation({
    mutationFn: _adminSinglePurchase.postSinglePurchase,
    onMutate: () => {
      toast.loading("Creating single purchase...", {
        id: "Create-single-purchase",
      });
    },
    onSuccess: async (response) => {
      toast.dismiss("Create-single-purchase");
      toast.success(response.message);
      onRemove();
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.dismiss("Create-single-purchase");
      console.log(error);
      toast.error(`Error occurred: ${error.response.data}`);
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent dark:bg-[hsl(20_8%_12%)]">
        <DialogTitle>Add Single Purchase {module} Bundle</DialogTitle>

        <div className="flex flex-col">
          <Label
            htmlFor="subject"
            className="text-sm font-medium text-muted-foreground"
          >
            {module} Credit
          </Label>
          <Input
            id="name"
            type="number"
            maxLength={11}
            onInput={(e) => {
              const target = e.target as HTMLInputElement;
              if (target.value.length > 11) {
                target.value = target.value.slice(0, 11);
              }
            }}
            onChange={(e) => setjobAdCredit(parseInt(e.target.value))}
            aria-invalid={!!errors.jobAdCredit}
            aria-describedby="jobAdCredit-error"
          />
          {errors.jobAdCredit && (
            <p id="jobAdCredit-error" className="text-red-600 text-sm">
              {errors.jobAdCredit}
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
            <div key={index} className="flex flex-col gap-1 mb-2">
              <div className="flex items-center gap-2">
                <Input
                  id={`selling-point-${index}`}
                  type="text"
                  maxLength={100}
                  value={point ?? ""}
                  onChange={(e) => handleSellingPointChange(e, index)}
                  className="flex-1"
                  aria-invalid={!!errors[`sellingPoint-${index}`]}
                  aria-describedby={`sellingPoint-error-${index}`}
                />
                {index > 0 && (
                  <Button
                    variant="destructive"
                    size="icon"
                    className="p-1"
                    onClick={() => removeSellingPoint(index)}
                  >
                    <Trash size={16} />
                  </Button>
                )}
              </div>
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
        </div>

        <div className="flex justify-end mb-4">
          <Button variant="outline" size="sm" onClick={addSellingPoint}>
            <PlusCircle className="mr-2" /> Add Selling Point
          </Button>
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
              onValueChange={(value) => setValidity(parseInt(value))}
              aria-invalid={!!errors.validity}
              aria-describedby="validity-error"
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Validity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Month</SelectItem>
                <SelectItem value="3">3 Months</SelectItem>
                <SelectItem value="6">6 Months</SelectItem>
                <SelectItem value="12">12 Months</SelectItem>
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
              onChange={(e) => setPrice(parseInt(e.target.value))}
              maxLength={15}
              className="w-48"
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
              onChange={(e) => setVAT(parseInt(e.target.value))}
              maxLength={11}
              className="w-24"
              onInput={(e) => {
                const target = e.target as HTMLInputElement;
                if (target.value.length > 11) {
                  target.value = target.value.slice(0, 11);
                }
              }}
              value={vat}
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
            checked={enabled}
            onCheckedChange={(checked) => setEnabled(checked)}
            id="schedule-plan-switch"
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
              onChange={(e) => setDate(e.target.value)}
              disabled={enabled ? true : false}
              className="display dark:[color-scheme:dark]"
              style={{ display: "block" }}
              id="start_date"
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
              onChange={(e) => setTime(e.target.value)}
              disabled={enabled ? true : false}
              className="display dark:[color-scheme:dark]"
              style={{ display: "block" }}
              id="time"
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
            onClick={(e) => {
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

export default CreateSinglePurchaseDialog;
