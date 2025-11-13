import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  IMembershipFeatureResponse,
  IUpdateMembershipRequest,
} from "@/models/adminModels/IMembership";
import { _adminMembershipPlan } from "@/services/admin/MembershipPlan/MembershipPlanService";
import { useMutation } from "@tanstack/react-query";
import { CirclePlus, MinusCircle } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

interface UpdateMembershipPlanDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  membershipPlanId: number;
  membershipPlanName: string;
  Price: number;
  Discount: number;
  Tax: number;
  keyFeatures: IMembershipFeatureResponse[] | null;
}

const updateMembershipSchema = z.object({
  price: z
    .number({ invalid_type_error: "Price is required" })
    .min(1, "Price must be greater than 0"),
  discount: z
    .number({ invalid_type_error: "Discount is required" })
    .min(0, "Discount cannot be negative"),
  tax: z
    .number({ invalid_type_error: "VAT is required" })
    .min(0, "VAT cannot be negative"),
  sellingPoints: z
    .array(
      z.object({
        featureDesc: z
          .string()
          .trim()
          .min(1, "Selling point description is required"),
      })
    )
    .min(1, "At least one selling point is required"),
});

type UpdateMembershipSchema = z.infer<typeof updateMembershipSchema>;

const UpdateMembershipPlanDialog = ({
  isOpen,
  onOpenChange,
  membershipPlanId,
  membershipPlanName,
  Price,
  Discount,
  Tax,
  keyFeatures,
}: UpdateMembershipPlanDialogProps) => {
  const form = useForm<UpdateMembershipSchema>({
    resolver: zodResolver(updateMembershipSchema),
    defaultValues: {
      price: Price,
      discount: Discount,
      tax: Tax,
      sellingPoints: keyFeatures?.map((f) => ({
        featureDesc: f.featureDesc ?? "",
      })) ?? [{ featureDesc: "" }],
    },
  });

  const { register, control, handleSubmit, setValue, reset, formState } = form;
  const { errors } = formState;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "sellingPoints",
  });

  useEffect(() => {
    reset({
      price: Price,
      discount: Discount,
      tax: Tax,
      sellingPoints: keyFeatures?.map((f) => ({
        featureDesc: f.featureDesc ?? "",
      })) ?? [{ featureDesc: "" }],
    });
  }, [Price, Discount, Tax, keyFeatures, reset]);

  const mutation = useMutation({
    mutationFn: _adminMembershipPlan.updateMembershipPlan,
    onSuccess: () => {
      toast.success("Membership Plan updated successfully.");
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const onSubmit = (values: UpdateMembershipSchema) => {
    const newData: IUpdateMembershipRequest = {
      membershipPlanId,
      price: values.price,
      discount: values.discount,
      tax: values.tax,
      sellingPoints: values.sellingPoints.map((sp) => ({
        featureId: null,
        membershipPlanId,
        featureDesc: sp.featureDesc.trim(),
      })),
    };

    const originalData: IUpdateMembershipRequest = {
      membershipPlanId,
      price: Price,
      discount: Discount,
      tax: Tax,
      sellingPoints:
        keyFeatures?.map((sp) => ({
          featureId: null,
          membershipPlanId,
          featureDesc: sp.featureDesc.trim(),
        })) ?? [],
    };

    const isEqual = JSON.stringify(newData) === JSON.stringify(originalData);

    if (isEqual) {
      toast.warning("No changes detected.");
      return;
    }

    mutation.mutate(newData);
  };

  // const onSubmit = (values: UpdateMembershipSchema) => {
  //   const data: IUpdateMembershipRequest = {
  //     membershipPlanId,
  //     price: values.price,
  //     discount: values.discount,
  //     tax: values.tax,
  //     sellingPoints: values.sellingPoints.map((sp) => ({
  //       featureId: null,
  //       membershipPlanId,
  //       featureDesc: sp.featureDesc,
  //     })),
  //   };
  //   mutation.mutate(data);
  // };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle className="text-lg font-semibold">
          Update {membershipPlanName} Membership Plan
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Price */}
          <div>
            <Label htmlFor="price">Price</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              {...register("price", { valueAsNumber: true })}
            />
            {errors.price && (
              <p className="text-red-500 text-sm">{errors.price.message}</p>
            )}
          </div>

          {/* Discount */}
          <div>
            <Label htmlFor="discount">Discount %</Label>
            <Input
              id="discount"
              type="number"
              step="0.01"
              {...register("discount", { valueAsNumber: true })}
            />
            {errors.discount && (
              <p className="text-red-500 text-sm">{errors.discount.message}</p>
            )}
          </div>

          {/* VAT */}
          <div>
            <Label htmlFor="tax">VAT %</Label>
            <Input
              id="tax"
              type="number"
              step="0.01"
              {...register("tax", { valueAsNumber: true })}
            />
            {errors.tax && (
              <p className="text-red-500 text-sm">{errors.tax.message}</p>
            )}
          </div>

          {/* Selling Points */}
          <div>
            <Label>Selling Points</Label>
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2 mt-2">
                <Input
                  type="text"
                  {...register(`sellingPoints.${index}.featureDesc`)}
                  placeholder={`Selling point #${index + 1}`}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="destructive"
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                >
                  <MinusCircle />
                </Button>
              </div>
            ))}
            {errors.sellingPoints && (
              <p className="text-red-500 text-sm mt-1">
                {errors.sellingPoints.message as string}
              </p>
            )}

            <div className="mt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ featureDesc: "" })}
              >
                <CirclePlus className="mr-2" />
                Add Selling Point
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full"
            >
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateMembershipPlanDialog;
