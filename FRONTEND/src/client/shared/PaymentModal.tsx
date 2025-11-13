import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

import { ComboBoxProvince } from "@/pages/jobposting/components/combobox-province";
import { Button } from "@/components/ui/button";
import { CircleAlert, CircleHelp, Lock } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  // paymentDetails: PaymentDetails
};

const PaymentModal = ({ isOpen, onOpenChange }: Props) => {
  const [currentPage, setCurrentPage] = useState(1);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-lg">
            {currentPage === 1 ? "Avail Advertising Credits" : "Payment"}
          </DialogTitle>
        </DialogHeader>

        <DialogDescription>
          <ScrollArea className="h-[calc(100vh-110px)] flex flex-1 flex-col gap-4 p-4 pt-4 items-center">
            {/* <Card className="w-full shadow hover:shadow-md hover:shadow-primary">
              <CardHeader className="flex flex-col ">
                <CardTitle className="text-lg font-semibold">
                  Business address
                </CardTitle>
                <CardDescription className="text-muted-foreground text-sm text-wrap">
                  To protect candidates and SEEK from fraud, we verify the
                  business address of all first-time hirers. Don't worry, we
                  only need to do this once.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex flex-col gap-1">
                  <Label className="flex items-center gap-1">
                    Country <CircleHelp className="w-4 h-4" />
                  </Label>
                  <Label className="text-muted-foreground text-base">
                    Philippines
                  </Label>
                </div>
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <Label className="">
                      Address Lines{" "}
                      <span className="text-red-700 text-base">*</span>
                    </Label>
                  </div>
                  <Input id="text" type="text" className="border rounded" />
                </div>
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <Label className="">
                      City, Town or Region{" "}
                      <span className="text-red-700 text-base">*</span>
                    </Label>
                  </div>
                  <Input id="text" type="text" className="border rounded" />
                </div>
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <Label className="">
                      Statue, Province or Territory{" "}
                      <span className="text-red-700 text-base">*</span>
                    </Label>
                  </div>
                  <ComboBoxProvince />
                </div>
                <div className="mb-4">
                  <div className="flex items-center mb-2">
                    <Label className="">
                      Postcode <span className="text-red-700 text-base">*</span>
                    </Label>
                  </div>
                  <Input id="text" type="text" className="border rounded" />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full">Next</Button>
              </CardFooter>
            </Card> */}

            <Card className="w-full shadow hover:shadow-md hover:shadow-primary">
              <CardHeader className="flex flex-col font-bold">
                <div className="flex items-center gap-1 mb-2">
                  <Label>Order Summary</Label>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label className="flex-1 font-bold">Item Name</Label>
                      <Label className="flex-1 text-right font-bold">
                        Item Cost
                      </Label>
                    </div>
                    <Separator className="bg-primary" />
                    <div className="flex justify-between">
                      <Label className="flex-1">Branded Ad Budget</Label>
                      <Label className="flex-1 text-right">1,600.00</Label>
                    </div>
                    <div className="flex justify-between">
                      <Label className="flex-1">Subtotal</Label>
                      <Label className="flex-1 text-right">1,600.00</Label>
                    </div>
                    <div className="flex justify-between">
                      <Label className="flex-1">VAT</Label>
                      <Label className="flex-1 text-right">12.00</Label>
                    </div>
                    <div className="flex justify-between">
                      <Label className="flex-1 font-bold">
                        Total incl. VAT
                      </Label>
                      <Label className="flex-1 text-right font-bold">
                        1,612.00
                      </Label>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="flex-1 font-bold">Payment Method</Label>
                    <div>
                      <RadioGroup defaultValue="option-one" className="mb-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="option-one" id="option-one" />
                          <Label htmlFor="option-one">Pay by card</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="option-two" id="option-two" />
                          <Label htmlFor="option-two">Pay by invoice</Label>
                        </div>
                      </RadioGroup>
                      <div className="flex items-center space-x-2">
                        <CircleAlert
                          className="inline-block text-sm"
                          size={15}
                        />
                        <Label className="inline-block text-wrap">
                          We could not move your card details to our new
                          website. Please enter your card details again.
                        </Label>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1 w-1/3">
                    <img
                      src="../src/images/payment-icons-paypal-visa-mastercard-american.png"
                      width={120}
                      height={10}
                    />
                    <div className="mb-4">
                      <div className="flex items-center mb-2">
                        <Label className="flex items-center mr-2">
                          Card Number{" "}
                          <Label className="text-red-400 text-xl">
                            &nbsp;*
                          </Label>
                        </Label>
                      </div>
                      <Input
                        id="text"
                        type="text"
                        placeholder="1234 1234 2311 1231"
                        className="border rounded"
                      />
                    </div>
                    <div className="mb-4">
                      <div className="flex flex-col space-y-2">
                        {/* Expiry Date and CVC Labels */}
                        <div className="flex items-center space-x-4">
                          <div className="flex flex-col">
                            <Label className="flex items-center">
                              Expiry Date{" "}
                              <span className="text-red-400 text-xl ml-1">
                                *
                              </span>
                            </Label>
                            <Input
                              id="expiry-date"
                              type="text"
                              placeholder="MM / YY"
                              className="w-24"
                            />
                          </div>
                          <div className="flex flex-col">
                            <Label className="flex items-center">
                              CVC{" "}
                              <span className="text-red-400 text-xl ml-1">
                                *
                              </span>
                            </Label>
                            <Input
                              id="cvc"
                              type="text"
                              placeholder="123"
                              className="w-16"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mb-4">
                    <div className="flex gap-1 mb-2">
                      <Checkbox className="inline-block" />
                      <Label className="inline-block">
                        Save your card details for future payment
                      </Label>
                    </div>
                    <div className="flex gap-1">
                      <Lock className="inline-block" size={15} />
                      <Label className="inline-block text-xs">
                        Your payment is secure. Your card details won't be
                        shared with other users on this.
                      </Label>
                    </div>
                  </div>
                </div>
              </CardHeader>
              {/* <CardContent></CardContent> */}
            </Card>
          </ScrollArea>
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
