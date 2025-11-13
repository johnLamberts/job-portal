import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  BetweenVerticalStart,
  BriefcaseBusiness,
  DollarSign,
  Mail,
  Minus,
  Plus,
  Video,
} from "lucide-react";
import { DialogDescription, DialogTrigger } from "@radix-ui/react-dialog";
import { useState } from "react";
import BannerCalendar from "./BannerCalendar";
import VideoAdCalendar from "./VideoAdCalendar";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface SinglePurchaseDetails {
  name: string;
  pricePerJobAdCredits: number;
  pricePerScoutEmailCredits: number;
  pricePerBannerAdCredits: number;
  pricePerVideoAdCredits: number;
}

interface ScoutEmailBundle {
  id: number;
  name: string;
  noOfCredits: number;
  price: number;
}

const scoutEmailBundles: ScoutEmailBundle[] = [
  {
    id: 1,
    name: "Starter Pack",
    noOfCredits: 300,
    price: 699.99,
  },
  {
    id: 2,
    name: "Basic Bundle",
    noOfCredits: 500,
    price: 979.99,
  },
  {
    id: 3,
    name: "Pro Package",
    noOfCredits: 1000,
    price: 1499.99,
  },
  {
    id: 4,
    name: "Business Pack",
    noOfCredits: 2000,
    price: 2499.99,
  },
  {
    id: 5,
    name: "Enterprise Bundle",
    noOfCredits: 5000,
    price: 7899.99,
  },
];

const singlePurchaseDetails: SinglePurchaseDetails = {
  name: "Single Purchase",
  pricePerJobAdCredits: 1500,
  pricePerScoutEmailCredits: 300,
  pricePerBannerAdCredits: 5000,
  pricePerVideoAdCredits: 7000,
};

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

const BuySinglePurchaseDialog = ({ isOpen, onOpenChange }: Props) => {
  const [jobAddQuantity, setJobAddQuantity] = useState(0);
  const [scoutEmailQty, setScoutEmailQty] = useState(0);
  const [bannerAdQty, setBannerAdQty] = useState(0);
  const [videoAdQty, setVideoAdQty] = useState(0);

  const [bannerCalendarDialog, setBannerCalendarDialog] = useState(false);
  const [videoAdCalendarDialog, setVideoAdCalendarDialog] = useState(false);

  const [selectedBundle, setSelectedBundle] = useState<ScoutEmailBundle | null>(
    null
  );

  const [isSelectScoutEmailBundleOpen, setIsSelectScoutEmailBundleOpen] =
    useState(false);

  const [subtotal, setSubtotal] = useState(0);

  const navigate = useNavigate();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 max-w-3xl rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Single Purchase</DialogTitle>
        <div className="flex flex-col gap-1">
          <DialogDescription className="text-base text-muted-foreground">
            Featured Banner Ad or Video Ad can be purchased depending on the
            availability
          </DialogDescription>
        </div>

        <div className="grid grid-cols-4 items-center">
          <div>
            <DialogDescription>Posting Feature</DialogDescription>
          </div>

          <div className="flex justify-center">
            <DialogDescription>Add Quantity</DialogDescription>
          </div>
          <div className="flex justify-center">
            <DialogDescription>Price per Qty.</DialogDescription>
          </div>

          <div className="flex justify-center">
            <DialogDescription>Total Cost</DialogDescription>
          </div>
        </div>
        {/* Package Form */}
        <form className="text-foreground">
          {/* Package Price */}
          <div className="grid grid-cols-4 items-center py-3 px-1 border-y border-border">
            <div>
              <Label
                htmlFor="jobAdCredit"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Normal Job Ads
              </Label>
            </div>

            <div className="flex items-center gap-1 justify-center ">
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (jobAddQuantity > 0) {
                    setJobAddQuantity((qty) => qty - 1);
                    setSubtotal(
                      jobAddQuantity *
                        singlePurchaseDetails.pricePerJobAdCredits +
                        scoutEmailQty *
                          singlePurchaseDetails.pricePerScoutEmailCredits +
                        (bannerAdQty +
                          singlePurchaseDetails.pricePerBannerAdCredits) +
                        videoAdQty *
                          singlePurchaseDetails.pricePerVideoAdCredits
                    );
                  }
                }}
              >
                <Minus />
              </Button>
              <Input
                id="perJobAdCredit"
                value={jobAddQuantity}
                defaultValue={singlePurchaseDetails?.pricePerJobAdCredits}
                className="max-w-9 border rounded"
              />
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  setJobAddQuantity((qty) => qty + 1);
                  setSubtotal(
                    jobAddQuantity *
                      singlePurchaseDetails.pricePerJobAdCredits +
                      scoutEmailQty *
                        singlePurchaseDetails.pricePerScoutEmailCredits +
                      (bannerAdQty +
                        singlePurchaseDetails.pricePerBannerAdCredits) +
                      videoAdQty * singlePurchaseDetails.pricePerVideoAdCredits
                  );
                }}
              >
                <Plus />
              </Button>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(singlePurchaseDetails.pricePerJobAdCredits)}
              </p>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(
                  jobAddQuantity * singlePurchaseDetails.pricePerJobAdCredits
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center py-3 px-1 border-y border-border">
            <div>
              <Label
                htmlFor="jobAdCredit"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Scout Email
              </Label>
            </div>

            <div className="flex justify-center">
              <Dialog open={isSelectScoutEmailBundleOpen}>
                <DialogTrigger asChild className="w-fit">
                  <Button
                    size="sm"
                    onClick={() => {
                      setIsSelectScoutEmailBundleOpen(true);
                    }}
                  >
                    {selectedBundle != null
                      ? `(${selectedBundle?.name}, ${selectedBundle.price})`
                      : "Select Bundle"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-[800px]">
                  <DialogHeader>
                    <DialogTitle>Choose your Scout Email Bundle</DialogTitle>
                  </DialogHeader>

                  <div className="flex flex-wrap items-center gap-3 gap-y-5">
                    {scoutEmailBundles.map((bundle) => {
                      return (
                        <Card className="w-[350px] hover:shadow-md hover:border-primary hover:shadow-primary ">
                          <CardHeader>
                            <div className="flex justify-between items-center">
                              <CardTitle className="text-lg">
                                {bundle.name}
                              </CardTitle>
                              <CardDescription className="font-semibold">
                                {new Intl.NumberFormat("en-US", {
                                  style: "currency",
                                  currency: "USD",
                                }).format(bundle.price)}
                              </CardDescription>
                            </div>
                            <CardDescription>
                              Click edit to update bundle information.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="flex justify-start gap-3">
                              <Mail size={24} />
                              <div>
                                <p className="text-base font-semibold">
                                  {bundle.noOfCredits}{" "}
                                  <span className="text-muted-foreground font-semibold">
                                    Scout Email credits
                                  </span>
                                </p>
                              </div>
                            </div>
                          </CardContent>
                          <CardFooter className="flex justify-end">
                            <Button
                              onClick={() => {
                                // setIsUpdateDialogOpen(true);
                                // setSelectedBundle(bundle);
                                setIsSelectScoutEmailBundleOpen(false);
                                setSelectedBundle(bundle);
                              }}
                            >
                              Choose
                            </Button>
                          </CardFooter>
                        </Card>
                      );
                    })}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* <Select>
              <SelectTrigger>
                <SelectValue placeholder="Bundle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="starter-pack">Starter Pack</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="business">Business Pack</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select> */}
            {/* <div className="flex justify-center items-center gap-1 ">
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (scoutEmailQty > 0) {
                    setScoutEmailQty((qty) => qty - 1);
                    setSubtotal(
                      jobAddQuantity *
                        singlePurchaseDetails.pricePerJobAdCredits +
                        scoutEmailQty *
                          singlePurchaseDetails.pricePerScoutEmailCredits +
                        (bannerAdQty +
                          singlePurchaseDetails.pricePerBannerAdCredits) +
                        videoAdQty *
                          singlePurchaseDetails.pricePerVideoAdCredits
                    );
                  }
                }}
              >
                <Minus />
              </Button>
              <Input
                id="perJobAdCredit"
                value={scoutEmailQty}
                defaultValue={singlePurchaseDetails?.pricePerJobAdCredits}
                className="max-w-9 border rounded"
              />
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  setScoutEmailQty((qty) => qty + 1);
                  setSubtotal(
                    jobAddQuantity *
                      singlePurchaseDetails.pricePerJobAdCredits +
                      scoutEmailQty *
                        singlePurchaseDetails.pricePerScoutEmailCredits +
                      (bannerAdQty +
                        singlePurchaseDetails.pricePerBannerAdCredits) +
                      videoAdQty * singlePurchaseDetails.pricePerVideoAdCredits
                  );
                }}
              >
                <Plus />
              </Button>
            </div> */}

            <div className="flex justify-center">
              <p>
                {/* {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(singlePurchaseDetails.pricePerScoutEmailCredits)} */}

                {selectedBundle?.price}
              </p>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(
                  scoutEmailQty *
                    singlePurchaseDetails.pricePerScoutEmailCredits
                )}
              </p>
            </div>
          </div>
          {/* <div className="grid grid-cols-4 items-center py-3 px-1 border-y border-border">
            <div>
              <Label
                htmlFor="jobAdCredit"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Scout Email
              </Label>
            </div>

            <div className="flex justify-center items-center gap-1 ">
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (scoutEmailQty > 0) {
                    setScoutEmailQty((qty) => qty - 1);
                    setSubtotal(
                      jobAddQuantity *
                        singlePurchaseDetails.pricePerJobAdCredits +
                        scoutEmailQty *
                          singlePurchaseDetails.pricePerScoutEmailCredits +
                        (bannerAdQty +
                          singlePurchaseDetails.pricePerBannerAdCredits) +
                        videoAdQty *
                          singlePurchaseDetails.pricePerVideoAdCredits
                    );
                  }
                }}
              >
                <Minus />
              </Button>
              <Input
                id="perJobAdCredit"
                value={scoutEmailQty}
                defaultValue={singlePurchaseDetails?.pricePerJobAdCredits}
                className="max-w-9 border rounded"
              />
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  setScoutEmailQty((qty) => qty + 1);
                  setSubtotal(
                    jobAddQuantity *
                      singlePurchaseDetails.pricePerJobAdCredits +
                      scoutEmailQty *
                        singlePurchaseDetails.pricePerScoutEmailCredits +
                      (bannerAdQty +
                        singlePurchaseDetails.pricePerBannerAdCredits) +
                      videoAdQty * singlePurchaseDetails.pricePerVideoAdCredits
                  );
                }}
              >
                <Plus />
              </Button>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(singlePurchaseDetails.pricePerScoutEmailCredits)}
              </p>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(
                  scoutEmailQty *
                    singlePurchaseDetails.pricePerScoutEmailCredits
                )}
              </p>
            </div>
          </div> */}

          <div className="grid grid-cols-4 items-center py-3 px-1 border-y border-border">
            <div>
              <Label
                htmlFor="jobAdCredit"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Featured Banner Ads
              </Label>
            </div>

            <div className="flex justify-center items-center gap-1">
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (bannerAdQty > 0) {
                    setBannerAdQty((qty) => qty - 1);
                    setSubtotal(
                      jobAddQuantity *
                        singlePurchaseDetails.pricePerJobAdCredits +
                        scoutEmailQty *
                          singlePurchaseDetails.pricePerScoutEmailCredits +
                        (bannerAdQty +
                          singlePurchaseDetails.pricePerBannerAdCredits) +
                        videoAdQty *
                          singlePurchaseDetails.pricePerVideoAdCredits
                    );
                  }
                }}
              >
                <Minus />
              </Button>
              <Input
                id="perJobAdCredit"
                value={bannerAdQty}
                defaultValue={singlePurchaseDetails?.pricePerJobAdCredits}
                className="max-w-9 border rounded"
              />
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  setBannerAdQty((qty) => qty + 1);
                  // setBannerCalendarDialog(true);
                  setSubtotal(
                    jobAddQuantity *
                      singlePurchaseDetails.pricePerJobAdCredits +
                      scoutEmailQty *
                        singlePurchaseDetails.pricePerScoutEmailCredits +
                      (bannerAdQty +
                        singlePurchaseDetails.pricePerBannerAdCredits) +
                      videoAdQty * singlePurchaseDetails.pricePerVideoAdCredits
                  );
                }}
              >
                <Plus />
              </Button>
              <BannerCalendar
                isOpen={bannerCalendarDialog}
                onOpenChange={setBannerCalendarDialog}
              />
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(singlePurchaseDetails.pricePerBannerAdCredits)}
              </p>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(
                  bannerAdQty * singlePurchaseDetails.pricePerBannerAdCredits
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center py-3 px-1 border-y border-border">
            <div>
              <Label
                htmlFor="jobAdCredit"
                className="text-sm font-medium text-muted-foreground flex gap-3"
              >
                <BriefcaseBusiness size={24} />
                Video Ad
              </Label>
            </div>

            <div className="flex justify-center items-center gap-1 ">
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  if (videoAdQty > 0) {
                    setVideoAdQty((qty) => qty - 1);
                    setSubtotal(
                      jobAddQuantity *
                        singlePurchaseDetails.pricePerJobAdCredits +
                        scoutEmailQty *
                          singlePurchaseDetails.pricePerScoutEmailCredits +
                        (bannerAdQty +
                          singlePurchaseDetails.pricePerBannerAdCredits) +
                        videoAdQty *
                          singlePurchaseDetails.pricePerVideoAdCredits
                    );
                  }
                }}
              >
                <Minus />
              </Button>
              <Input
                id="perJobAdCredit"
                value={videoAdQty}
                defaultValue={singlePurchaseDetails?.pricePerJobAdCredits}
                className="max-w-9 border rounded"
              />
              <Button
                size="icon"
                onClick={(e) => {
                  e.preventDefault();
                  setVideoAdQty((qty) => qty + 1);
                  // setVideoAdCalendarDialog(true);
                  setSubtotal(
                    jobAddQuantity *
                      singlePurchaseDetails.pricePerJobAdCredits +
                      scoutEmailQty *
                        singlePurchaseDetails.pricePerScoutEmailCredits +
                      (bannerAdQty +
                        singlePurchaseDetails.pricePerBannerAdCredits) +
                      videoAdQty * singlePurchaseDetails.pricePerVideoAdCredits
                  );
                }}
              >
                <Plus />
              </Button>
              <VideoAdCalendar
                isOpen={videoAdCalendarDialog}
                onOpenChange={setVideoAdCalendarDialog}
              />
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(singlePurchaseDetails.pricePerVideoAdCredits)}
              </p>
            </div>

            <div className="flex justify-center">
              <p>
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(
                  videoAdQty * singlePurchaseDetails.pricePerVideoAdCredits
                )}
              </p>
            </div>
          </div>

          <div className="mt-8 text-sm flex justify-end pr-8">
            <div className="flex flex-col items-end">
              <DialogDescription>
                Subtotal:{" "}
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(3000)}
              </DialogDescription>
              <DialogDescription>
                VAT(12%):{"  "}
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(7800)}
              </DialogDescription>

              <DialogDescription>
                OrderTotal:{"  "}
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(10800)}
              </DialogDescription>
            </div>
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
                  navigate("/payment");
                }}
              >
                Proceed to Payment
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BuySinglePurchaseDialog;
