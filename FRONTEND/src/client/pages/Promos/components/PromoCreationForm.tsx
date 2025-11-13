import React, { useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface PromoCreationFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const PromoCreationForm = ({
  isOpen,
  onOpenChange,
}: PromoCreationFormProps) => {
  const [promoCode, setPromoCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [amount, setAmount] = useState<number>(0);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [status, setStatus] = useState<"active" | "inactive">("active");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPromo = {
      code: promoCode,
      description,
      discountType,
      amount,
      startDate,
      endDate,
      status,
    };
    console.log("New Promo:", newPromo);
    // TODO: Send the newPromo object to your backend

    // Reset form fields after submission
    resetForm();
  };

  const resetForm = () => {
    setPromoCode("");
    setDescription("");
    setDiscountType("percentage");
    setAmount(0);
    setStartDate("");
    setEndDate("");
    setStatus("active");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Promo</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-muted-foreground" htmlFor="promoCode">
              Promo Code
            </Label>
            <Input
              className="rounded mt-1"
              id="promoCode"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              required
              placeholder="Enter promo code"
            />
          </div>

          <div>
            <Label className="text-muted-foreground" htmlFor="description">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Enter promo description"
            />
          </div>

          <div>
            <Label className="text-muted-foreground" htmlFor="discountType">
              Discount Type
            </Label>
            <Select
              onValueChange={(value) =>
                setDiscountType(value as "percentage" | "fixed")
              }
            >
              <SelectTrigger id="discountType">{discountType}</SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Percentage</SelectItem>
                <SelectItem value="fixed">Fixed Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-muted-foreground" htmlFor="amount">
              Amount
            </Label>
            <Input
              className="rounded mt-1"
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              required
              placeholder="Enter discount amount"
            />
          </div>

          <div>
            <Label className="text-muted-foreground" htmlFor="startDate">
              Start Date
            </Label>
            <Input
              className="rounded mt-1"
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          <div>
            <Label className="text-muted-foreground" htmlFor="endDate">
              End Date
            </Label>
            <Input
              className="rounded mt-1"
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          <div>
            <Label className="text-muted-foreground" htmlFor="status">
              Status
            </Label>
            <Select
              onValueChange={(value) =>
                setStatus(value as "active" | "inactive")
              }
            >
              <SelectTrigger id="status">{status}</SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={resetForm}>
              Cancel
            </Button>

            <Button type="submit" variant="default">
              Save Promo
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PromoCreationForm;
