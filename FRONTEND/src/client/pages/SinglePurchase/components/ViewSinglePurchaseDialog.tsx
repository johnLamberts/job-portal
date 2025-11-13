import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IAddToCart, SelectedVoucher } from "@/models/adminModels/IOrder";
import { ISinglePurchaseResponse } from "@/models/adminModels/ISinglePurchase";
import { _adminOrderService } from "@/services/admin/Order/order";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CalendarIcon, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type Props = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    singlePurchaseId: number;
    singlePurchase: ISinglePurchaseResponse[];
    onRemove: () => void;
}

const ViewSinglePurchaseDialog = ({ isOpen, onOpenChange, singlePurchaseId, singlePurchase, onRemove }: Props) => {
    const singlePurchaseDetails = singlePurchase.find((sp) => sp.singlePurchaseId === singlePurchaseId) || null;
    const [quantity, setQuantity] = useState(1);
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const increaseQuantity = () => setQuantity((q) => Math.min(q + 1, 99));
    const decreaseQuantity = () => setQuantity((q: number) => Math.max(q - 1, 1));
    const [selectedVoucher, setSelectedVoucher] = useState<SelectedVoucher | null>(null);
    const [checkoutItems, setCheckoutItems] = useState<Set<{
        id: string;
        validity: number;
        unitPrice: number;
        vatAmount: number;
        vat: number;
        quantity: number;
        subtotal: number;
        totalVatAmount: number;
        total: number;
        featureType: string;
        featureCredit: number;
    }>>(new Set());

    //Add to cart function
    const handleAddToCart = (singlePurhcaseId: number, quantity: number) => {
        const data: IAddToCart = {
            SinglePurchaseId: singlePurhcaseId,
            Quantity: quantity,
        }
        mutation.mutate(data);
    };
    const mutation = useMutation({
        mutationFn: _adminOrderService.addToCart,
        onSuccess: (response) => {
            toast.success(response.message);
            onRemove();
            onOpenChange(false);
            setIsLoading(false);
        },
        onError: (error: any) => {
            console.log(error);
            toast.error(`Error occurred: ${error.response.data}`);
            setIsLoading(false);
        },
    });
    
    // Reset quantity when dialog opens
    useEffect(() => {
        if (isOpen) {
            setQuantity(1);
        }

    }, [isOpen]);
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md w-full">
                {/* Top Section: Credits and Features */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Credit Details */}
                    <div className="flex flex-col space-y-3">
                        <h3 className="text-xl font-bold text-gray-800">{singlePurchaseDetails?.featureCredits} Credits</h3>
                        <p className="text-lg font-semibold text-gray-700">₱ {singlePurchaseDetails?.price.toLocaleString()}.00</p>
                        <div className="flex items-center text-sm text-gray-500 mt-2">
                            <CalendarIcon size={16} className="mr-2" />
                            <span>{singlePurchaseDetails?.validityInMonths} month/s validity</span>
                        </div>
                    </div>

                    {/* Feature List */}
                    <div className="flex flex-col space-y-2">
                        <h4 className="text-md font-semibold text-gray-700">Features</h4>
                        {singlePurchaseDetails?.sellingPoints && singlePurchaseDetails.sellingPoints.length > 0 ? (
                            <ul className="text-gray-600 text-sm space-y-1">
                                {singlePurchaseDetails.sellingPoints.map((point, idx) => (
                                    <li key={idx} className="flex gap-2 items-center">
                                        <Check size={18} className="my-auto w-7 h-7 text-primary font-semibold" />
                                        <span className="">{point.sellingPointsDesc}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-400 italic text-sm">No features listed.</p>
                        )}
                    </div>
                </div>

                <hr className="border-t border-gray-200" />

                {/* Quantity Selector */}
                <div className="flex justify-between items-center">
                    <label className="text-xl font-medium text-gray-700">Quantity</label>
                    <div className="flex space-x-2">
                        <button
                            type="button"
                            onClick={decreaseQuantity}
                            className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-100"
                        >
                            -
                        </button>
                        <Input
                            id="price"
                            type="number"
                            className="w-24 text-center border border-gray-300 rounded-md h-9 focus:ring-primary focus:border-primary [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-moz-appearance]:textfield"
                            value={quantity}
                            onChange={(e) =>
                                setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))
                            }
                        />

                        <button
                            type="button"
                            onClick={increaseQuantity}
                            className="w-9 h-9 flex items-center justify-center border border-gray-300 rounded-md text-gray-600 hover:bg-gray-100"
                        >
                            +
                        </button>
                    </div>
                </div>

                {/* Totals Section */}
                <div className="space-y-2 text-md text-gray-700">
                    <div className="flex justify-between">
                        <span>Total Credits</span>
                        <span>{((singlePurchaseDetails?.featureCredits ?? 0) * quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2, }).format((singlePurchaseDetails?.price ?? 0) * quantity)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>VAT ({singlePurchaseDetails?.vat}%)</span>
                        <span>{new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", minimumFractionDigits: 2, }).format(((singlePurchaseDetails?.price ?? 0) * quantity * ((singlePurchaseDetails?.vat ?? 0) / 100)))}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg">
                        <span className="">Grand Total</span>
                        <span>
                            {new Intl.NumberFormat("en-PH", {
                                style: "currency",
                                currency: "PHP",
                                minimumFractionDigits: 2,
                            }).format(((singlePurchaseDetails?.price ?? 0) * quantity * (1 + (singlePurchaseDetails?.vat ?? 0) / 100)))}
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                    <Button variant="outline"
                        onClick={() => {
                            setIsLoading(true);
                            handleAddToCart(singlePurchaseDetails?.singlePurchaseId ?? 0, quantity);
                        }}
                        disabled={isLoading}
                        >
                        {isLoading ? 'Saving...' : 'Add to Cart'}
                    </Button>
                    <Button
                    onClick={() => {
                        const item = {
                            id: "direct-single-purchase-"+singlePurchaseDetails?.singlePurchaseId+"-"+quantity+"",
                            validity: singlePurchaseDetails?.validityInMonths ?? 0,
                            unitPrice: singlePurchaseDetails?.price ?? 0,
                            vatAmount: ((singlePurchaseDetails?.price ?? 0) * quantity) * ((singlePurchaseDetails?.vat ?? 0) / 100),
                            vat: singlePurchaseDetails?.vat ?? 0,
                            quantity: quantity,
                            subtotal: (singlePurchaseDetails?.price ?? 0) * quantity,
                            totalVatAmount: ((singlePurchaseDetails?.price ?? 0) * quantity) * ((singlePurchaseDetails?.vat ?? 0) / 100),
                            total: ((singlePurchaseDetails?.price ?? 0) * quantity) + (((singlePurchaseDetails?.price ?? 0) * quantity) * ((singlePurchaseDetails?.vat ?? 0) / 100)),
                            featureType: singlePurchaseDetails?.featureType ?? "",
                            featureCredit: singlePurchaseDetails?.featureCredits ?? 0,
                        };
                        
                        // Create the new array BEFORE calling setCheckoutItems
                        const newCheckoutItems = [...checkoutItems, item];
                        
                        setCheckoutItems(new Set(newCheckoutItems));
                        navigate("/client/single-purchase/checkout", {
                            state: {
                                checkoutItems: newCheckoutItems,
                                selectedVoucher: selectedVoucher,
                            },
                        });
                        
                    }}
                    >
                        Proceed to Payment
                    </Button>
                    {/* <button
                        className="px-4 py-2 rounded-md bg-primary text-white hover:bg-primary/90"
                        onClick={proceedToPayment}
                    >
                        Proceed to Payment
                    </button> */}
                </div>
            </DialogContent>
        </Dialog>

    );
}

export default ViewSinglePurchaseDialog;