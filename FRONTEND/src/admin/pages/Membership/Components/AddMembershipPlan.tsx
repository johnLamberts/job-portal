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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IMembershipRequest } from "@/models/adminModels/IMembership";
import { _adminMembershipPlan } from "@/services/admin/MembershipPlan/MembershipPlanService";
import { useMutation } from "@tanstack/react-query";
import { Trash, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface AddMembershipPlanDialog {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddMembershipPlanDialog = ({
  isOpen,
  onOpenChange,
}: AddMembershipPlanDialog) => {
  const [keyFeatures, setKeyFeatures] = useState<(string | null)[]>([null]);
  const [membershipType, setMembershipType] = useState<string>("");
  const [price, setPrice] = useState<number>(0);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const handleKeyFeaturesChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const updatedKeyFeatures = [...keyFeatures];
    updatedKeyFeatures[index] =
      e.target.value.trim() === "" ? null : e.target.value;
    setKeyFeatures(updatedKeyFeatures);
  };

  const addKeyFeatures = () => {
    if (keyFeatures.length >= 3) {
      toast.error("You can only add up to 3 key features.");
      return;
    } else {
      setKeyFeatures([...keyFeatures, null]);
    }
  };

  const removeKeyFeatures = (index: number) => {
    setKeyFeatures(keyFeatures.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (!isOpen) {
      setKeyFeatures([null]);
      setMembershipType("");
      setPrice(0);
      setDiscount(0);
    }
  }, [isOpen]);

  const handleAddMembershipPlan = () => {
    const newMembershipPlan: IMembershipRequest = {
      MembershipPlanId: 0,
      MembershipPlanName: membershipType,
      Price: price,
      Tax: tax,
      Discount: discount,
      KeyFeatures: keyFeatures
        .filter((feature) => feature !== null)
        .map((feature) => ({
          MembershipPlanId: 0,
          FeatureDesc: feature,
        })),
    };

    mutation.mutate(newMembershipPlan);
  };

  const mutation = useMutation({
    mutationFn: _adminMembershipPlan.postMembershipPlan,
    onSuccess: async (response) => {
      toast.success(response.message);
      onOpenChange(false);
    },
    onError: (error: any) => {
      console.log(error);
      toast.error(`Error occurred: ${error.message}`);
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent ">
        <DialogTitle className="text-lg font-semibold">
          Add Membership Plan
        </DialogTitle>
        <div className="flex flex-col">
          <Label
            htmlFor="category"
            className="text-sm font-medium text-muted-foreground"
          >
            Membership Type
          </Label>
          <Select onValueChange={(value) => setMembershipType(value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Bronze">Bronze</SelectItem>
              <SelectItem value="Silver">Silver</SelectItem>
              <SelectItem value="Gold">Gold</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            />
          </div>
          <div className="flex flex-col md:col-span-1">
            <Label
              htmlFor="price"
              className="text-sm font-medium text-muted-foreground"
            >
              Discount %
            </Label>
            <Input
              id="price"
              type="number"
              onChange={(e) => setDiscount(parseInt(e.target.value))}
            />
          </div>
          <div className="flex flex-col md:col-span-1">
            <Label
              htmlFor="tax"
              className="text-sm font-medium text-muted-foreground"
            >
              Tax %
            </Label>
            <Input
              id="tax"
              type="number"
              onChange={(e) => setTax(parseInt(e.target.value))}
            />
          </div>
        </div>
        <div className="flex flex-col">
          <Label
            htmlFor="key-features"
            className="text-sm font-medium text-muted-foreground"
          >
            Key Features:
          </Label>
          {keyFeatures.map((point, index) => (
            <div key={index} className="flex items-center gap-2 mb-2">
              <Input
                id={`key-features-${index}`}
                type="text"
                value={point ?? ""}
                onChange={(e) => handleKeyFeaturesChange(e, index)}
                className="flex-1"
              />
              {index > 0 && (
                <Button
                  variant="destructive"
                  size="icon"
                  className="p-1"
                  onClick={() => removeKeyFeatures(index)}
                >
                  <Trash size={16} />
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end mb-4">
          <Button variant="outline" size="sm" onClick={addKeyFeatures}>
            <PlusCircle className="mr-2" /> Add Key Features
          </Button>
        </div>
        <DialogFooter>
          <Button
            variant="default"
            onClick={(e) => {
              //onRemove();
              handleAddMembershipPlan();
            }}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddMembershipPlanDialog;
