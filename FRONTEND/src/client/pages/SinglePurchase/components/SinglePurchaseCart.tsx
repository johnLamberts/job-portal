import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ArrowLeft } from "lucide-react";
import singlePurchhaseLogo from "@/assets/singlepurchase.png";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { ICartList, SelectedVoucher } from "@/models/adminModels/IOrder";
import { useMutation, useQuery } from "@tanstack/react-query";
import { _adminOrderService } from "@/services/admin/Order/order";
import RemoveItemCartDialog from "./RemoveItemCartDialog";
import { toast } from "sonner";
import CouponSelection from "./CouponSelectionDialog";

const Cart = () => {
  const navigate = useNavigate();
  const currentUser = useSelector((state: RootState) => state.auth);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cartId, setCartId] = useState<string>("");
  const [postedCarts, setPostedCarts] = useState<ICartList[]>([]);
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] =
    useState<SelectedVoucher | null>(null);
  const [Subtotal, setSubtotal] = useState<number>(0);
  const [vatAmount, setVatAmount] = useState<number>(0);
  const [grandTotal, setGrandTotal] = useState<number>(0);
  const [isOpenDeleteDialog, setIsOpenDeleteDialog] = useState<boolean>(false);
  const [checkAll, setCheckAll] = useState(false);
  const [checkedItems, setCheckedItems] = useState(new Set());
  const [checkoutItems, setCheckoutItems] = useState<
    Set<{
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
    }>
  >(new Set());

  const { data, refetch } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const response = await _adminOrderService.getCartList();
      setIsLoading(false);
      return response;
    },
    queryKey: ["postedCarts"],
    refetchOnWindowFocus: false,
    enabled: true,
  });
  console.log(data?.length, "WAHHHHHHHHHHHHHHH");

  const handleQuantityChange = async (cartId: string, newQuantity: number) => {
    setPostedCarts((prev) => {
      const newCarts = prev.map((item) => {
        if (item.cartId === cartId) {
          const newVatAmount = item.unitPrice * newQuantity * (item.vat / 100);
          return { ...item, quanity: newQuantity, vatAmount: newVatAmount };
        }
        return item;
      });

      // If the item is checked, recalculate totals
      const isChecked = checkedItems.has(cartId);
      if (isChecked) {
        const oldItem = prev.find((item) => item.cartId === cartId);
        const newItem = newCarts.find((item) => item.cartId === cartId);
        if (oldItem && newItem) {
          const oldSubtotal = oldItem.unitPrice * oldItem.quanity;
          const newSubtotal = newItem.unitPrice * newItem.quanity;
          const oldVat = oldSubtotal * (oldItem.vat / 100);
          const newVat = newSubtotal * (newItem.vat / 100);

          const oldTotal = oldItem
            ? oldItem.unitPrice * oldItem.quanity + oldVat
            : 0;
          const newTotal = newItem
            ? newItem.unitPrice * newItem.quanity + newVat
            : 0;

          setSubtotal((prev) => {
            if (!oldItem) return prev;
            return Math.max(
              0,
              prev -
                oldItem.unitPrice * oldItem.quanity +
                (newItem?.unitPrice ?? 0) * (newItem?.quanity ?? 0)
            );
          });
          setVatAmount((prev) =>
            Math.max(0, prev - (oldVat ?? 0) + (newVat ?? 0))
          );
          setGrandTotal((prev) => Math.max(0, prev - oldTotal + newTotal));
          setCheckoutItems((prev) => {
            const newSet = new Set(prev);
            for (let item of newSet) {
              if (item.id === cartId) {
                newSet.delete(item);
                break;
              }
            }

            const updatedItem = {
              id: newItem.cartId,
              validity: newItem.validity,
              unitPrice: newItem.unitPrice,
              vatAmount: newVat,
              vat: newItem.vat,
              quantity: newItem.quanity,
              subtotal: newSubtotal,
              totalVatAmount: newVat,
              total: newTotal,
              featureType: newItem.featureType,
              featureCredit: newItem.featureCredit,
            };

            newSet.add(updatedItem);
            return newSet;
          });
        }
      }

      return newCarts;
    });

    try {
      await _adminOrderService.updateCartQuantity(cartId, newQuantity);
    } catch (error) {
      console.error("Failed to update quantity", error);
    }
  };

  const mutation = useMutation({
    mutationFn: (id: string) => _adminOrderService.removeItemCart(id),
    onMutate: async () => {
      setIsLoading(true);
    },
    onSuccess: async (response) => {
      refetch();
      setIsLoading(false);
    },
    onError: (error: any) => {
      setIsLoading(false);
      toast.error(`Error occurred: ${error.response.data.message ?? error}`);
    },
  });

  const handleDelete = (id: string) => {
    mutation.mutate(id);
  };

  useEffect(() => {
    if (postedCarts.length === 0) return;

    const allChecked = checkedItems.size === postedCarts.length;
    setCheckAll(allChecked);
  }, [checkedItems, postedCarts]);

  useEffect(() => {
    if (data) {
      setPostedCarts(data);
    }
    setCheckedItems(new Set());
    setSubtotal(0);
    setVatAmount(0);
    setGrandTotal(0);
    setSelectedVoucher(null);
    setCheckoutItems(new Set());
  }, [data]);

  return (
    <div className="max-w-5xl max-lg:max-w-2xl mx-auto p-4">
      <h1 className="text-xl font-semibold text-slate-900">
        <Button onClick={() => navigate(-1)} variant="ghost" size="icon">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        Single Purchase Cart
      </h1>
      <div className="grid lg:grid-cols-5 lg:gap-x-8 gap-x-6 gap-y-8 mt-6">
        <div className="lg:col-span-3 space-y-6 max-h-[700px] overflow-y-auto">
          {isLoading && (
            <div className="flex justify-center items-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          )}
          {!isLoading && (
            <Card className="flex gap-4 px-4 py-4 border shadow-sm rounded-md">
              <div className="flex gap-1 sm:gap-1 max-sm:flex-col">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="checkall"
                    checked={checkAll}
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      setCheckAll(isChecked);

                      if (isChecked) {
                        let newCheckedItems = new Set();
                        let newCheckoutItems = new Set();
                        let subtotal = 0;
                        let vat = 0;
                        let grandTotal = 0;

                        postedCarts.forEach((cart) => {
                          const quantity = cart.quanity;
                          const itemTotal = cart.unitPrice * quantity;
                          const itemVatAmount = itemTotal * (cart.vat / 100);
                          const itemGrandTotal = itemTotal + itemVatAmount;

                          subtotal += itemTotal;
                          vat += itemVatAmount;
                          grandTotal += itemGrandTotal;

                          newCheckedItems.add(cart.cartId);

                          newCheckoutItems.add({
                            id: cart.cartId,
                            validity: cart.validity,
                            unitPrice: cart.unitPrice,
                            vatAmount: itemVatAmount,
                            vat: cart.vat,
                            quantity: quantity,
                            subtotal: itemTotal,
                            totalVatAmount: itemVatAmount,
                            total: itemGrandTotal,
                            featureType: cart.featureType,
                            featureCredit: cart.featureCredit,
                          });
                        });

                        setCheckedItems(newCheckedItems);
                        setCheckoutItems(
                          newCheckoutItems as Set<{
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
                          }>
                        );
                        setSubtotal(subtotal);
                        setVatAmount(vat);
                        setGrandTotal(grandTotal);
                      } else {
                        setCheckedItems(new Set());
                        setCheckoutItems(new Set());
                        setSubtotal(0);
                        setVatAmount(0);
                        setGrandTotal(0);
                      }
                    }}
                    className="w-4 h-4 text-slate-800 border-gray-300 rounded focus:ring-slate-800"
                  />
                  <label
                    htmlFor="checkall"
                    className="text-sm font-medium text-slate-900"
                  >
                    Select All
                  </label>
                </div>
              </div>
            </Card>
          )}
          {!isLoading &&
            postedCarts.map((cart, index) => (
              <Card
                key={index}
                className="flex gap-4 px-4 py-4 border shadow-sm rounded-md"
              >
                <div className="flex gap-1 sm:gap-1 max-sm:flex-col">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id={"cart-" + cart.cartId}
                      checked={checkedItems.has(cart.cartId)}
                      className="w-4 h-4 text-slate-800 border-gray-300 rounded focus:ring-slate-800"
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        const quantity = cart.quanity;
                        const itemTotal = cart.unitPrice * cart.quanity;
                        const itemVatAmount = itemTotal * (cart.vat / 100);
                        const itemGrandTotal = itemTotal + itemVatAmount;
                        setCheckedItems((prev) => {
                          const newSet = new Set(prev);
                          if (isChecked) {
                            newSet.add(cart.cartId);
                            setSubtotal((prev) =>
                              Math.max(0, prev + itemTotal)
                            );
                            setVatAmount((prev) =>
                              Math.max(0, prev + itemVatAmount)
                            );
                            setGrandTotal((prev) =>
                              Math.max(0, prev + itemGrandTotal)
                            );
                          } else {
                            newSet.delete(cart.cartId);
                            setSubtotal((prev) =>
                              Math.max(0, prev - itemTotal)
                            );
                            setVatAmount((prev) =>
                              Math.max(0, prev - itemVatAmount)
                            );
                            setGrandTotal((prev) =>
                              Math.max(0, prev - itemGrandTotal)
                            );
                          }
                          return newSet;
                        });
                        const itemDetails = {
                          id: cart.cartId,
                          validity: cart.validity,
                          unitPrice: cart.unitPrice,
                          vatAmount: itemVatAmount,
                          vat: cart.vat,
                          quantity: quantity,
                          subtotal: itemTotal,
                          totalVatAmount: itemVatAmount,
                          total: itemGrandTotal,
                          featureType: cart.featureType,
                          featureCredit: cart.featureCredit,
                        };

                        setCheckoutItems((prev) => {
                          const newSet = new Set(prev);
                          if (isChecked) {
                            newSet.add(itemDetails);
                          } else {
                            for (let item of newSet) {
                              if (item.id === cart.cartId) {
                                newSet.delete(item);
                                break;
                              }
                            }
                          }
                          return newSet;
                        });
                      }}
                    />
                  </div>
                  <div className="w-24 h-24 shrink-0">
                    <img
                      src={singlePurchhaseLogo}
                      alt="single-purchase-logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-4">
                    <div>
                      <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                        {cart.featureCredit} {cart.featureType} Credit/s
                      </h3>
                      <p className="text-[13px] font-medium text-slate-500 flex items-center gap-2">
                        Validity:{" "}
                        <span className="text-slate-900">
                          {cart.validity} Month
                        </span>
                      </p>
                      <p className="text-[13px] font-medium text-slate-500 flex items-center gap-2">
                        Unit Price:{" "}
                        <span className="text-slate-900">
                          {new Intl.NumberFormat("en-PH", {
                            style: "currency",
                            currency: "PHP",
                            minimumFractionDigits: 2,
                          }).format(cart.unitPrice)}
                        </span>
                      </p>
                      <p className="text-[13px] font-medium text-slate-500 flex items-center gap-2">
                        VAT Amount ({cart.vat}%):{" "}
                        <span className="text-slate-900">
                          {new Intl.NumberFormat("en-PH", {
                            style: "currency",
                            currency: "PHP",
                            minimumFractionDigits: 2,
                          }).format(
                            cart.unitPrice * cart.quanity * (cart.vat / 100)
                          )}
                        </span>
                      </p>
                    </div>
                    <div className="">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {new Intl.NumberFormat("en-PH", {
                          style: "currency",
                          currency: "PHP",
                          minimumFractionDigits: 2,
                        }).format(
                          cart.unitPrice * cart.quanity +
                            cart.unitPrice * cart.quanity * (cart.vat / 100)
                        )}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="ml-auto flex flex-col justify-between items-end">
                  <div className="flex items-start gap-4">
                    <Trash2
                      className="w-4 h-4 text-slate-400 hover:text-red-600 cursor-pointer"
                      onClick={() => {
                        setCartId(cart.cartId);
                        setIsOpenDeleteDialog(true);
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-3 mt-auto">
                    <Button
                      size="icon"
                      className="w-[18px] h-[18px] p-0 bg-slate-800 rounded-full"
                      onClick={() => {
                        if (cart.quanity > 1) {
                          handleQuantityChange(cart.cartId, cart.quanity - 1);
                        } else {
                          setCartId(cart.cartId);
                          setIsOpenDeleteDialog(true);
                        }
                      }}
                    >
                      <Minus className="w-3 h-3 text-white" />
                    </Button>
                    <span className="font-semibold text-base leading-[18px]">
                      {cart.quanity}
                    </span>
                    <Button
                      size="icon"
                      className="w-[18px] h-[18px] p-0 bg-slate-800 rounded-full"
                      onClick={() =>
                        handleQuantityChange(cart.cartId, cart.quanity + 1)
                      }
                    >
                      <Plus className="w-3 h-3 text-white" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
        </div>

        <div className="lg:col-span-2 bg-white rounded-md px-4 py-6 h-max shadow-sm border border-gray-200">
          <ul className="text-slate-500 font-medium space-y-4">
            <li className="flex flex-wrap gap-4 text-sm">
              Subtotal{" "}
              <span className="ml-auto font-semibold text-slate-900">
                {new Intl.NumberFormat("en-PH", {
                  style: "currency",
                  currency: "PHP",
                  minimumFractionDigits: 2,
                }).format(Subtotal)}
              </span>
            </li>
            <li className="flex flex-wrap gap-4 text-sm">
              Total VAT Amount{" "}
              <span className="ml-auto font-semibold text-slate-900">
                {new Intl.NumberFormat("en-PH", {
                  style: "currency",
                  currency: "PHP",
                  minimumFractionDigits: 2,
                }).format(vatAmount)}
              </span>
            </li>
            <li className="flex flex-wrap gap-4 text-sm">
              Discount{" "}
              <span className="ml-auto font-semibold text-slate-900">
                ₱0.00
              </span>
            </li>
            {selectedVoucher && (
              <li className="flex flex-wrap gap-4 text-sm">
                Coupon{" "}
                <span className="ml-auto font-semibold text-slate-900">
                  {selectedVoucher.discountType == "Percentage"
                    ? `(${new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(
                        (grandTotal * selectedVoucher?.promoAmount) / 100
                      )}) ${selectedVoucher.promoAmount}%`
                    : new Intl.NumberFormat("en-PH", {
                        style: "currency",
                        currency: "PHP",
                        minimumFractionDigits: 2,
                      }).format(selectedVoucher.promoAmount)}{" "}
                  OFF
                </span>
              </li>
            )}

            <hr className="border-slate-300" />
            <li className="flex flex-wrap gap-4 text-sm font-semibold text-slate-900">
              Total{" "}
              <span className="ml-auto">
                {new Intl.NumberFormat("en-PH", {
                  style: "currency",
                  currency: "PHP",
                  minimumFractionDigits: 2,
                }).format(
                  Math.max(
                    0,
                    grandTotal -
                      (selectedVoucher?.discountType == "Percentage"
                        ? (grandTotal * selectedVoucher?.promoAmount) / 100
                        : selectedVoucher?.promoAmount || 0)
                  )
                )}
              </span>
            </li>
          </ul>
          <div className="mt-8 space-y-4">
            {data?.length < 1 ? (
              <Button
                disabled
                type="button"
                className="text-sm px-4 py-2.5 w-full font-medium tracking-wide bg-slate-800 hover:bg-slate-900 text-white rounded-md cursor-pointer"
              >
                Proceed to Checkout
              </Button>
            ) : (
              <Button
                type="button"
                className="text-sm px-4 py-2.5 w-full font-medium tracking-wide bg-slate-800 hover:bg-slate-900 text-white rounded-md cursor-pointer"
                onClick={() => {
                  if (checkoutItems.size > 0) {
                    navigate("/client/single-purchase/checkout", {
                      state: {
                        checkoutItems: Array.from(checkoutItems),
                        selectedVoucher: selectedVoucher,
                      },
                    });
                  } else {
                    toast.error(
                      `Please select at least one item to proceed to checkout.`
                    );
                  }
                }}
              >
                Proceed to Checkout
              </Button>
            )}
            <Button
              type="button"
              className="text-sm px-4 py-2.5 w-full font-medium tracking-wide bg-slate-50 hover:bg-slate-100 text-slate-900 border border-gray-300 rounded-md cursor-pointer"
              onClick={() => navigate(-1)}
            >
              Continue Purchasing
            </Button>
          </div>
        </div>
      </div>

      <RemoveItemCartDialog
        isOpen={isOpenDeleteDialog}
        onOpenChange={(open) => setIsOpenDeleteDialog(open)}
        onRemove={() => {
          handleDelete(cartId);
          setIsOpenDeleteDialog(false);
        }}
      />

      <CouponSelection
        isOpen={isCouponDialogOpen}
        onOpenChange={(open) => setIsCouponDialogOpen(open)}
        limit={Subtotal}
        onRemove={(voucher) => {
          setSelectedVoucher(voucher);
          setIsCouponDialogOpen(false);
        }}
      />
    </div>
  );
};
export default Cart;
