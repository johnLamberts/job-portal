import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowDown10, ArrowUp01, CalendarIcon, TrashIcon } from "lucide-react";
import UpdateSinglePurchaseDetails from "../components/UpdateSinglePurchaseDetailsDialog";
import CreateSinglePurchaseDialog from "../components/CreateSinglePurchaseDialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { _adminSinglePurchase } from "@/services/admin/SinglePurchase/SinglePurchaseService";
import { ISinglePurchaseResponse } from "@/models/adminModels/ISinglePurchase";
import { useNavigate } from "react-router-dom";
import DeleteSinglePurchaseAlertDialog from "../components/DeleteSinglePurchaseAlertDialog";
import { toast } from "sonner";
import LoginDialog from "@/admin/shared/LoginDialog";

type Props = {};

const JobAdSinglePurchaseMaster = (props: Props) => {
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [sortOrder, setSortOrder] = useState<Record<number, string>>({
    1: "desc",
    3: "desc",
    6: "desc",
    12: "desc",
  });
  const [adsByDuration, setAdsByDuration] = useState<
    Record<number, ISinglePurchaseResponse[]>
  >({});
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [postedJobAds, setPostedJobs] = useState<ISinglePurchaseResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [singlePurchaseId, setSinglePurchaseId] = useState<number>(0);
  const [
    isDeleteSinglePurchaseAlertDialogOpen,
    setIsDeleteSinglePurchaseAlertDialogOpen,
  ] = useState(false);
  const [singlePurchaseInfo, setSinglePurchaseInfo] =
    useState<ISinglePurchaseResponse | null>(null);
  const { data, refetch: refetchJobAdSinglePurchase } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const jobAds = await _adminSinglePurchase.getSinglePurchase("Job Ad");
      setIsLoading(false);
      return jobAds;
    },
    queryKey: [
      "postedJobAds",
      "Job Ad",
      // sortOrder[selectedDuration],
      // selectedDuration,
    ],
    refetchOnWindowFocus: false,
    enabled: true,
  });

  // Update state when data is fetched successfully
  useEffect(() => {
    if (data) {
      setPostedJobs(data);
    }
  }, [data]);
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (id: number) => _adminSinglePurchase.deleteSinglePurchase(id),
    onSuccess: async (response) => {
      toast.success("Single Purchase Deleted Successfully!");
      refetchJobAdSinglePurchase();
    },
    onError: (error: any) => {
      toast.error(`Error occurred ${error}`);
    },
  });

  const handleDelete = (id: number) => {
    mutation.mutate(id);
  };

  const handleSortOrder = (duration: number) => {
    console.log(duration), setSelectedDuration(duration);
    setSortOrder((prev) => ({
      ...prev,
      [duration]: prev[duration] === "desc" ? "asc" : "desc",
    }));
  };

  return (
    <div className="px-4">
      <div className="flex justify-between items-center mb-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-x-2">
            <h2 className="text-xl font-semibold">Single Purchase</h2>
            <span className="text-lg font-bold text-green-500">
              Job Advertisement
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="default" onClick={() => setIsCreateDialogOpen(true)}>
            Add Bundle
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/admin/single-purchase/history")}
          >
            History
          </Button>
        </div>
      </div>

      {isLoading && <div>Loading Job Ad Single Purchase Package</div>}

      {!isLoading && (
        <div className="space-y-6">
          {[1, 3, 6, 12].map((duration) => {
            const filteredAds = postedJobAds.filter(
              (ad) => Number(ad.validityInMonths) === duration
            );

            const currentSortOrder = sortOrder[duration] ?? "desc";
            const sortedAds = [...filteredAds].sort((a, b) => {
              if (currentSortOrder === "asc") {
                return a.price - b.price;
              } else {
                return b.price - a.price;
              }
            });
            return (
              <div key={duration}>
                <div className="flex justify-between items-center w-full mb-2">
                  <h2 className="text-lg font-semibold">
                    Valid for {duration} Month/s
                  </h2>
                  {filteredAds.length > 0 && (
                    <div
                      className="inline-flex items-center rounded-md border-2 py-1 px-2 font-semibold cursor-pointer"
                      onClick={() => handleSortOrder(duration)}
                    >
                      {currentSortOrder === "desc" ? (
                        <span className="font-semibold">
                          Sort by price{" "}
                          <ArrowDown10 className="inline-block ml-1" />
                        </span>
                      ) : (
                        <span className="font-semibold">
                          Sort by price{" "}
                          <ArrowUp01 className="inline-block ml-1" />
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {filteredAds.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {sortedAds.map((ad, index) => (
                      <Card
                        key={index}
                        className="border p-4 flex flex-col justify-between hover:z-10 transform transition-transform duration-300 hover:scale-103 hover:border-yellow-500 hover:border-[2px]"
                      >
                        <CardContent className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-gray-500">
                              <CalendarIcon size={16} />
                              <span>
                                {ad.validityInMonths} month/s validity
                              </span>
                            </div>
                            <div className="relative group">
                              <button
                                className="flex items-center text-red-500"
                                onClick={() => {
                                  setSinglePurchaseId(ad.singlePurchaseId);
                                  setIsDeleteSinglePurchaseAlertDialogOpen(
                                    true
                                  );
                                }}
                              >
                                <TrashIcon size={18} />
                              </button>
                              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-700 text-white text-xs rounded py-1 px-2">
                                Delete
                              </div>
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-green-700">
                              {ad.featureCredits} Job Ad
                            </h3>
                            <p className="text-lg font-semibold">
                              ₱ {ad.price.toLocaleString()}.00
                            </p>
                          </div>
                        </CardContent>
                        <div className="flex items-center justify-end p-2 gap-2">
                          <Button
                            className="h-8"
                            variant="default"
                            onClick={() => {
                              setIsUpdateDialogOpen(true);
                              const selectedAd = postedJobAds.find(
                                (jobAd) =>
                                  jobAd.singlePurchaseId == ad.singlePurchaseId
                              );
                              if (selectedAd) {
                                setIsUpdateDialogOpen(true);
                                setSinglePurchaseInfo(selectedAd);
                              }
                            }}
                          >
                            Update
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">
                    No job ads available for {duration} months.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <UpdateSinglePurchaseDetails
        isOpen={isUpdateDialogOpen}
        onOpenChange={(isOpen) => {
          setIsUpdateDialogOpen(isOpen);
        }}
        singlePurchaseInfo={singlePurchaseInfo}
        onRemove={() => {
          refetchJobAdSinglePurchase();
        }}
      />

      <CreateSinglePurchaseDialog
        isOpen={isCreateDialogOpen}
        onOpenChange={(isOpen) => {
          setIsCreateDialogOpen(isOpen);
        }}
        module="Job Ad"
        onRemove={() => {
          refetchJobAdSinglePurchase();
        }}
      />

      <DeleteSinglePurchaseAlertDialog
        isOpen={isDeleteSinglePurchaseAlertDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteSinglePurchaseAlertDialogOpen(open);
        }}
        onRemove={() => {
          handleDelete(singlePurchaseId);
          setIsDeleteSinglePurchaseAlertDialogOpen(false);
        }}
      />

      <LoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
        title="Login to Single Purchase Job Ad"
      />
    </div>
  );
};

export default JobAdSinglePurchaseMaster;
