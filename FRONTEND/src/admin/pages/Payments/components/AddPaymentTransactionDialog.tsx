import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import EmailAlertDialogOpen from "@/pages/ModeratorAccounts/components/EmailAlertDialogOpen";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SelectGroup } from "@/components/ui/select";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const AddPaymentTransactionDialog = ({ isOpen, onOpenChange }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-32 p-6 max-w-2xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Add Payment Transaction</DialogTitle>
        {/* Add User Form */}
        <form className="space-y-4 text-foreground">
          {/* New User Information */}

          <div className="grid grid-cols-1 gap-3">
            <div className="flex flex-col space-y-2">
              <Label
                htmlFor="firstName"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                Payment Method
              </Label>
              <RadioGroup defaultValue="bank_transfer" className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bank_transfer" id="option-one" />
                  <Label htmlFor="bank_transfer">Bank Transfer</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="invoice" id="option-two" />
                  <Label htmlFor="invoice">Invoice</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex flex-col space-y-2 w-2/3 mb-1">
              <Label
                htmlFor="firstName"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                Transaction No.
              </Label>
              <Input
                id="firstName"
                type="text"
                defaultValue={""}
                className="mt-1 p-2 border rounded"
              />
            </div>

            <div className="flex flex-col space-y-2 w-2/3 mb-1">
              <Label
                htmlFor="firstName"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                Client Email
              </Label>
              <Input
                id="firstName"
                type="text"
                defaultValue={""}
                className="mt-1 p-2 border rounded"
              />
            </div>

            <div className="flex flex-col space-y-2 w-2/3 mb-1">
              <Label
                htmlFor="datePaid"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                Payment Date
              </Label>
              <Input
                id="firstName"
                type="date"
                defaultValue={""}
                className="mt-1 p-2 border rounded "
              />
            </div>
          </div>

          <div className="grid grid-cols-2">
            <div className="flex flex-col space-y-2 w-2/3 mb-1">
              <Label
                htmlFor="planType"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                Plan Type
              </Label>
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Choose Plan Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="apple">Package</SelectItem>
                    <SelectItem value="banana">Monthly Subscription</SelectItem>
                    <SelectItem value="blueberry">One-Time Payment</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col space-y-2 w-2/3 mb-1">
              <Label
                htmlFor="planType"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                Package Type
              </Label>
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Package Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="apple">Basic</SelectItem>
                    <SelectItem value="banana">Standard</SelectItem>
                    <SelectItem value="blueberry">Premium</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col space-y-2 w-2/3 mb-1">
            <Label
              htmlFor="planType"
              className="text-sm font-medium text-muted-foreground flex gap-3"
            >
              Month Validity
            </Label>
            <Select>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Month Validity" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="apple">1 month</SelectItem>
                  <SelectItem value="banana">3 months</SelectItem>
                  <SelectItem value="blueberry">6 months</SelectItem>
                  <SelectItem value="cherry">12 months</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            {/* Send and Cancel Buttons */}
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="ghost"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenChange(false);
                }}
              >
                Cancel
              </Button>
              {/* Alert Dialog Confirmation */}
              <Button
                variant="default"
                onClick={(e) => {
                  e.preventDefault();

                  /* Logic to send email */
                  onOpenChange(false);
                }}
              >
                Add
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddPaymentTransactionDialog;
