import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarIcon, ShoppingCart, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery } from "@tanstack/react-query";
import { _adminSinglePurchase } from "@/services/admin/SinglePurchase/SinglePurchaseService";
import { ISinglePurchaseResponse } from "@/models/adminModels/ISinglePurchase";
import ViewSinglePurchaseDialog from "./components/ViewSinglePurchaseDialog";
import { IAddToCart } from "@/models/adminModels/IOrder";
import { _adminOrderService } from "@/services/admin/Order/order";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { IRTUpdatedSinglePurchaseMasterResponse } from "@/models/masterModels/RealTimeResponse/UpdatedMasterModel";
import { useReactQuerySubscription } from "@/hooks/use-react-query-subscription";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {};

const SinglePurchaseMaster = (props: Props) => {
  const navigate = useNavigate();
  const featureType: Array<
    "Job Ad" | "Scout Email" | "Banner Ad" | "Video Ad"
  > = ["Job Ad", "Scout Email", "Banner Ad", "Video Ad"];
  const [selectedFeature, setSelectedFeature] = useState<
    "Job Ad" | "Scout Email" | "Banner Ad" | "Video Ad"
  >("Job Ad");
  const [isViewSinglePurchaseDialogOpen, setIsViewSinglePurchaseDialogOpen] =
    useState(false);
  const [singlePurchaseId, setSinglePurchaseId] = useState<number>(0);
  const [loadingItemId, setLoadingItemId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [postedAds, setPostedAds] = useState<ISinglePurchaseResponse[]>([]);

  const [cartCount, setCartCount] = useState(0);
  const { data, refetch: refetchJobAdSinglePurchase } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const jobAds = await _adminSinglePurchase.getSinglePurchase(
        selectedFeature
      );
      setIsLoading(false);
      return jobAds;
    },
    queryKey: ["postedAds", selectedFeature],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  const handleAddToCart = (singlePurhcaseId: number, quantity: number) => {
    const data: IAddToCart = {
      SinglePurchaseId: singlePurhcaseId,
      Quantity: quantity,
    };
    mutation.mutate(data);
  };

  // Get Cart Count for the cart icon
  const { data: cartData, refetch: refetchCartCount } = useQuery({
    queryFn: async () => {
      const response = await _adminOrderService.CartCount();
      return response;
    },
    queryKey: ["cartCount"],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  const mutation = useMutation({
    mutationFn: _adminOrderService.addToCart,
    onSuccess: (response) => {
      toast.success(response.message);
      setLoadingItemId(null);
      refetchCartCount().then((updatedCartData) => {
        if (updatedCartData?.data) {
          setCartCount(updatedCartData.data.cartCount);
        }
      }); // Refetch the cart count after successful add to cart
    },
    onError: (error: any) => {
      console.log(error);
      setIsLoading(false);
      toast.error(`Error occurred: ${error.message}`);
      setLoadingItemId(null);
    },
  });

  const handleSinglePurchaseId = (id: number) => {
    setSinglePurchaseId(id);
  };

  useEffect(() => {
    if (data) {
      setPostedAds(data);
    }
    if (cartData) {
      setCartCount(cartData.cartCount);
    }
  }, [data, cartData]);

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  //   Subscribe to any UPDATE events in single purchase items
  // useEffect(() => {
  //   if (!accessToken) return; // Don't connect if no access token

  //   const url = `${notificationApiBaseUrl}/chathub`;
  //   console.log("Url: ", url);
  //   const connection = new signalR.HubConnectionBuilder()
  //     .withUrl(`${notificationApiBaseUrl}/chathub`, {
  //       accessTokenFactory: () => accessToken || "",
  //     })
  //     .withAutomaticReconnect()
  //     .build();

  //   connection
  //     .start()
  //     .then(() => console.log("Connected to signal R!"))
  //     .catch((err: any) => console.error("SingalR Connection Error: ", err));

  //   connection.on(
  //     "ReceiveUpdatedSinglePurchase",
  //     (res: IRTUpdatedSinglePurchaseMasterResponse) => {
  //       console.log("After Receiving    from signal R: ", res);
  //       // Do the state update here
  //       setPostedAds((prevItems) => {
  //         let updated = prevItems;

  //         if (res.eventResponseType === "CREATE") {
  //           // Add the item in the state array
  //           updated = [...updated, res];
  //         }

  //         if (res.eventResponseType === "UPDATE") {
  //           // // Check if there is an item to be removed
  //           // if (res.singlePurchaseIdToRemove) {
  //           //   updated = updated.filter(
  //           //     (pi) => pi.singlePurchaseId !== res.singlePurchaseIdToRemove
  //           //   );
  //           // }

  //           //   Check if there is an item to be updated
  //           const exists = updated.some(
  //             (pi) => pi.singlePurchaseId === res.singlePurchaseIdToRemove
  //           );

  //           if (exists) {
  //             // Update item in the state array
  //             updated = updated.map((pi) =>
  //               pi.singlePurchaseId === res.singlePurchaseIdToRemove ? res : pi
  //             );
  //           } else {
  //             //Append item in the state array
  //             updated = [...updated, res];
  //           }
  //         }

  //         if (res.eventResponseType === "DELETE") {
  //           // Check if there is an item to be removed
  //           if (res.singlePurchaseIdToRemove) {
  //             updated = updated.filter(
  //               (pi) => pi.singlePurchaseId !== res.singlePurchaseIdToRemove
  //             );
  //           }
  //         }

  //         return updated;
  //       });
  //     }
  //   );

  //   return () => {
  //     console.log("Disconnecting SignalR...");
  //     connection.stop();
  //   };
  // }, [accessToken]);

  useReactQuerySubscription<IRTUpdatedSinglePurchaseMasterResponse>({
    methodName: "ReceiveUpdatedSinglePurchase",
    stateUpdate: (res) => {
      setPostedAds((prevItems) => {
        let updated = prevItems;

        if (res.eventResponseType === "CREATE") {
          // Add the item in the state array
          updated = [...updated, res];
        }

        if (res.eventResponseType === "UPDATE") {
          // // Check if there is an item to be removed
          // if (res.singlePurchaseIdToRemove) {
          //   updated = updated.filter(
          //     (pi) => pi.singlePurchaseId !== res.singlePurchaseIdToRemove
          //   );
          // }

          //   Check if there is an item to be updated
          const exists = updated.some(
            (pi) => pi.singlePurchaseId === res.singlePurchaseIdToRemove
          );

          if (exists) {
            // Update item in the state array
            updated = updated.map((pi) =>
              pi.singlePurchaseId === res.singlePurchaseIdToRemove ? res : pi
            );
          } else {
            //Append item in the state array
            updated = [...updated, res];
          }
        }

        if (res.eventResponseType === "DELETE") {
          // Check if there is an item to be removed
          if (res.singlePurchaseIdToRemove) {
            updated = updated.filter(
              (pi) => pi.singlePurchaseId !== res.singlePurchaseIdToRemove
            );
          }
        }

        return updated;
      });
    },
  });

  return (
    <div className="px-7 py-4 ">
      <section className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-semibold">Single Purchase</h2>
          <Button
            className="rounded-3xl flex items-center gap-2 text-sky-500 relative"
            variant="outline"
            onClick={() => navigate("/client/single-purchase/cart")}
          >
            <ShoppingCart />
            <span>Cart</span>
            {cartCount != 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Button>
        </div>
        <div className="flex justify-center items-center gap-x-6">
          {featureType.map((f) => (
            <Badge
              className="text-xl cursor-pointer"
              onClick={() => setSelectedFeature(f)}
              variant={f == selectedFeature ? "default" : "outline"}
            >
              {f}
            </Badge>
          ))}
        </div>
      </section>
      <section className="mt-12">
        {isLoading && (
          <div>
            {[1, 2, 6, 12].map((duration) => {
              return (
                <div key={duration}>
                  <h2 className="text-lg font-semibold">
                    Valid for {duration} Month/s
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((index) => {
                      return (
                        <Skeleton
                          key={index}
                          className="h-36 rounded-2xl bg-gray-300 dark:bg-gray-700 animate-pulse"
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {!isLoading && (
          <div className="space-y-6">
            {[1, 3, 6, 12].map((duration) => {
              const filteredAds = postedAds
                .filter((ad) => Number(ad.validityInMonths) === duration)
                .sort((a, b) => a.price - b.price);

              return (
                <div key={duration}>
                  <h2 className="text-lg font-semibold">
                    Valid for {duration} Month/s
                  </h2>
                  {filteredAds.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {filteredAds.map((ad, index) => (
                        <Card
                          key={index}
                          className="border border-gray-300 p-6 flex flex-col md:flex-row justify-between items-stretch gap-6 rounded-2xl shadow-sm"
                        >
                          {/* Left Side */}
                          <div className="flex flex-col space-y-3 w-full md:w-1/2">
                            <h3 className="text-lg font-bold text-gray-800">
                              {ad.featureCredits} Credits
                            </h3>
                            <p className="text-lg font-semibold text-gray-700">
                              ₱ {ad.price.toLocaleString()}.00
                            </p>
                            <div className="flex items-center text-sm text-gray-500 mt-2">
                              <CalendarIcon size={16} className="mr-2" />
                              <span>
                                {ad.validityInMonths} month/s validity
                              </span>
                            </div>
                          </div>

                          {/* Center Separator */}
                          <div className="hidden md:block w-px bg-gray-200"></div>

                          {/* Right Side */}
                          <div className="flex flex-col justify-between w-full md:w-full">
                            <div className="flex-grow">
                              {ad.sellingPoints &&
                              ad.sellingPoints.length > 0 ? (
                                <ul className="text-gray-600 text-sm space-y-1">
                                  {ad.sellingPoints.map((point, idx) => (
                                    <li
                                      key={idx}
                                      className="flex gap-2 items-center"
                                    >
                                      <Check
                                        size={18}
                                        className="my-auto w-7 h-7 text-primary font-semibold"
                                      />
                                      <span className="">
                                        {point.sellingPointsDesc}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-gray-400 italic text-sm">
                                  No items listed.
                                </p>
                              )}
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                              <Button
                                key={ad.singlePurchaseId}
                                className="rounded-3xl"
                                variant="outline"
                                onClick={(e) => {
                                  setLoadingItemId(ad.singlePurchaseId);
                                  handleAddToCart(ad.singlePurchaseId, 1);
                                }}
                              >
                                {loadingItemId === ad.singlePurchaseId ? (
                                  "Saving..."
                                ) : (
                                  <ShoppingCart />
                                )}
                              </Button>
                              <Button
                                className="rounded-3xl bg-sky-500"
                                onClick={(e) => {
                                  handleSinglePurchaseId(ad.singlePurchaseId);
                                  setIsViewSinglePurchaseDialogOpen(true);
                                }}
                              >
                                Purchase
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">
                      No items available for {duration} months.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ViewSinglePurchaseDialog
        isOpen={isViewSinglePurchaseDialogOpen}
        onOpenChange={(open) => setIsViewSinglePurchaseDialogOpen(open)}
        singlePurchaseId={singlePurchaseId}
        singlePurchase={postedAds}
        onRemove={() => {
          refetchCartCount().then((updatedCartData) => {
            if (updatedCartData?.data) {
              setCartCount(updatedCartData.data.cartCount);
            }
          });
        }}
      />
    </div>
  );
};

export default SinglePurchaseMaster;
