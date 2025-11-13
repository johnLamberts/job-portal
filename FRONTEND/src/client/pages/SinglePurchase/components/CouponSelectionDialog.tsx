import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { SelectedVoucher } from "@/models/adminModels/IOrder";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import moment from "moment";
import { Coupon } from "@/models/adminModels/IOrder";
import { _adminOrderService } from "@/services/admin/Order/order";

// const coupons: Coupon[] = [
//     {
//         id: 1,
//         discount: 200,
//         description: "On Purchase Over PHP999",
//         validTill: "31 May 2025",
//         code: "SAVE200",
//         purchaseLimit: 999
//     },
//     {
//         id: 2,
//         discount: 150,
//         description: "On Orders Above PHP750",
//         validTill: "30 June 2025",
//         code: "DISCOUNT150",
//         purchaseLimit: 750
//     },
//     {
//         id: 3,
//         discount: 100,
//         description: "On Minimum Spend of PHP500",
//         validTill: "15 July 2025",
//         code: "OFF100",
//         purchaseLimit: 500
//     },
//     {
//         id: 4,
//         discount: 300,
//         description: "Exclusive for New Users",
//         validTill: "31 May 2025",
//         code: "NEW300",
//         purchaseLimit: null
//     },
//     {
//         id: 5,
//         discount: 250,
//         description: "Weekend Special Offer",
//         validTill: "01 June 2025",
//         code: "WEEKEND250",
//         purchaseLimit: null
//     },
//     {
//         id: 6,
//         discount: 5000,
//         description: "No Minimum Spend",
//         validTill: "31 Dec 2025",
//         code: "FREESAVE",
//         purchaseLimit: 0
//     },
//     {
//         id: 7,
//         discount: 500,
//         description: "On Purchase Over PHP3000",
//         validTill: "15 Aug 2025",
//         code: "BIGSAVE500",
//         purchaseLimit: 3000
//     },
//     {
//         id: 8,
//         discount: 120,
//         description: "On Groceries Above PHP600",
//         validTill: "10 Sept 2025",
//         code: "GROCERY120",
//         purchaseLimit: 600
//     },
//     {
//         id: 9,
//         discount: 180,
//         description: "Limited Time Deal",
//         validTill: "20 May 2025",
//         code: "LIMITED180",
//         purchaseLimit: null
//     }
// ];

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (coupon: SelectedVoucher) => void;
  limit: number;
};

const CouponSelection = ({ isOpen, onOpenChange, onRemove, limit }: Props) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<Coupon[]>([]);

  const { refetch } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const response = await _adminOrderService.getCouponList();
      setIsLoading(false);
      return response;
    },
    queryKey: ["coupon-list"],
    enabled: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    setPromoCode([]);
    if (isOpen) {
      setIsLoading(true);
      refetch().then((res) => {
        if (res.data) setPromoCode(res.data);
        setIsLoading(false);
      });
    }
  }, [isOpen, refetch]);

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-5xl w-full" style={{ zIndex: 9999 }}>
        <AlertDialogHeader>
          <AlertDialogTitle className={promoCode.length == 0 ? "hidden" : ""}>
            Available Voucher
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription>
          <div className="w-full pb-4">
            {isLoading && (
              <div className="flex justify-center items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            )}
            <div
              className={
                promoCode.length == 0
                  ? "grid grid-cols-1"
                  : "grid grid-cols-3 gap-6"
              }
            >
              {/* Coupon Card */}
              {promoCode.length == 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center mt-5">
                  <h2 className="text-xl font-semibold text-gray-700">
                    No Voucher Available
                  </h2>
                  <p className="text-gray-500 mt-2 mb-6">
                    You haven’t any voucher available yet. Contact JK-admin to
                    request one! <br />{" "}
                    <a
                      href="mailto:advertising@bilingual-job.com"
                      className="font-bold text-blue-600 hover:underline"
                    >
                      advertising@bilingual-job.com
                    </a>
                  </p>
                </div>
              ) : (
                promoCode.map((coupon) => (
                  <div
                    key={coupon.promoCodeId}
                    className={
                      "w-[320px] flex bg-white border border-gray-200 shadow-md rounded-xl overflow-hidden" +
                      (coupon.promoStock === "Limited" &&
                      coupon.purchaseLimit == 0
                        ? " opacity-50 cursor-not-allowed"
                        : "")
                    }
                  >
                    {/* Left: Discount Box */}
                    <div className="bg-green-700 text-white w-24 flex flex-col items-center justify-center py-4 rounded-l-xl">
                      <span className="text-base font-bold">
                        {coupon.discountType === "Percentage"
                          ? `${coupon.promoAmount}%`
                          : new Intl.NumberFormat("en-PH", {
                              style: "currency",
                              currency: "PHP",
                              minimumFractionDigits: 2,
                            }).format(coupon.promoAmount)}
                      </span>
                      <span className="text-xs font-light">OFF</span>
                    </div>

                    {/* Right: Details */}
                    <div className="flex-1 px-4 py-3 flex flex-col justify-between">
                      <div className="mb-1">
                        <h3 className="text-sm font-semibold text-gray-800 mb-0.5 line-clamp-2">
                          {coupon.description}
                        </h3>
                        <p className="text-xs text-gray-500 mb-0.5">
                          Valid till:{" "}
                          {moment(coupon.endDate).format("DD MMM YYYY")}
                        </p>
                        <span className="text-xs text-red-500 block">
                          {coupon.promoStock === "Limited" &&
                            coupon.purchaseLimit == 0 &&
                            "Fully redeemed"}

                          {coupon.promoStock === "Limited" &&
                            coupon.purchaseLimit != 0 &&
                            `Limit:   ${coupon.purchaseLimit}`}

                          {coupon.promoStock !== "Limited" && "∞"}
                        </span>
                      </div>

                      {/* Bottom Row: Code and Button */}
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-700 font-mono bg-gray-100 px-2 py-1 rounded">
                          {coupon.code}
                        </span>
                        <Button
                          className={
                            "text-sm bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-md font-semibold disabled:opacity-50 disabled:cursor-not-allowed" +
                            (coupon.purchaseLimit == 0 &&
                            coupon.promoStock == "Limited"
                              ? " opacity-50 cursor-not-allowed"
                              : "")
                          }
                          disabled={
                            coupon.purchaseLimit == 0 &&
                            coupon.promoStock == "Limited"
                          }
                          onClick={() => {
                            onRemove(coupon);
                          }}
                        >
                          Select
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </AlertDialogDescription>
        <AlertDialogFooter className="flex justify-between w-full px-2">
          <div>
            <AlertDialogCancel className="order-1">Cancel</AlertDialogCancel>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
export default CouponSelection;
