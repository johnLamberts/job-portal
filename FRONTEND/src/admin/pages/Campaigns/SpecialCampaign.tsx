import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  IPackage,
  ISpecialCamapaignDto,
} from "@/models/adminModels/ISpecialCampaign";
import {
  getSpecialCampaign,
  getSpecialCampaignHistory,
} from "@/services/admin/SpecialCampaign/Special-Campaign-service";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  ArrowUpDown,
  BetweenHorizontalEnd,
  Briefcase,
  Mail,
  Video,
} from "lucide-react";
import { useState } from "react";
import UpdateSpecialCampaignDialog from "./components/UpdateSpecialCampaign";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";

import { Search } from "@mui/icons-material";
import { ColumnDef } from "@tanstack/react-table";

import CreateSpecialCampaignDialog from "./components/CreateSpecialCampaign";
import ReactivateCampaignDialog from "./components/ReactivateCammpaign";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { formatNumber } from "@/helpers/numberFormatter";
import RemoveCampaignAlertDialog from "./components/DeleteCampaignDialog";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import LoginDialog from "@/admin/shared/LoginDialog";
import { formatDate } from "@/helpers/dateFormatter";

const SpecialCampaign = () => {
  const [open, setIsOpen] = useState<boolean>(false);
  const [openRemoveDialog, setIsRemoveDialog] = useState<boolean>(false);
  const [openCreateCampaign, setIsCreateCampaignOpen] =
    useState<boolean>(false);
  const [openReactivateDialog, setIsReactivateDialog] =
    useState<boolean>(false);
  const [campaignId, setcampaignId] = useState<number | undefined>();
  const [packageData, setPackage] = useState<IPackage | undefined>();
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string>("PromoEndDate");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [triggerQuery, setTriggerQuery] = useState(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(true);

  const { data: activeCampaign, isLoading: isLoadingActive } = useQuery({
    queryKey: ["SpecialCampaignMasterData"],
    queryFn: () => getSpecialCampaign(),
    staleTime: 5000,
  });

  const {
    data: dataHistory,
    isLoading: isLoadingDataHistory,
    refetch,
  } = useQuery({
    queryKey: [
      "SpecialCampaignHistoryMasterData",
      page,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    ],
    queryFn: () =>
      getSpecialCampaignHistory({
        page: page,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm,
      }),
    staleTime: 5000,
    enabled: searchTerm == "",
  });

  const allPackages: IPackage[] = activeCampaign
    ? activeCampaign.flatMap(
        (campaign: ISpecialCamapaignDto) => campaign.packages || []
      )
    : [];

  const handleButtonClick = () => {
    console.log(searchTerm, "Search button");

    if (searchTerm.trim()) {
      setTriggerQuery(true);
      refetch();
    } else {
      setTriggerQuery(false);
      toast.warning("Please enter a company name.");
    }
  };

  const columns: ColumnDef<IPackage, unknown>[] = [
    {
      id: "no",
      header: "No.",
      cell: ({ row }) => (page - 1) * pageSize + (row.index + 1),
    },
    {
      accessorKey: "createDate",
      header: ({ column }) => (
        <Label
          className="w-[90px] text-center text-xs font-bold flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("createDate");
            setSortOrder(newSortOrder);
          }}
        >
          Create Date
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = row.original.createDate
          ? new Date(row.original.createDate)
          : null;

        return (
          <div className="w-[90px] text-center text-xs">
            {date ? format(date, "MMM-dd-yyyy") : ""}
          </div>
        );
      },
    },
    {
      accessorKey: "promoTitle",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("promoTitle");
            setSortOrder(newSortOrder);
          }}
          className="text-xs font-bold flex"
        >
          Campaign Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[150px] text-center text-xs break-words overflow-visible text-wrap">
          {row.original.promoTitle}
        </div>
      ),
    },
    {
      accessorKey: "promoStartDate",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("promoStartDate");
            setSortOrder(newSortOrder);
          }}
          className="w-[80px] items-center text-xs font-bold flex"
        >
          Start Date
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = row.original.promoStartDate
          ? new Date(row.original.promoStartDate)
          : null;

        return (
          <div className="w-full text-center text-xs">
            {date ? format(date, "MMM-dd-yyyy") : ""}
          </div>
        );
      },
    },
    {
      accessorKey: "promoEndDate",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("promoEndDate");
            setSortOrder(newSortOrder);
          }}
          className="w-[80px] text-xs font-bold flex"
        >
          End Date
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = row.original.promoEndDate
          ? new Date(row.original.promoEndDate)
          : null;

        return (
          <div className="w-full text-center text-xs">
            {date ? format(date, "MMM-dd-yyyy") : ""}
          </div>
        );
      },
    },
    {
      accessorKey: "jobAdCredits",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("jobAdCredits");
            setSortOrder(newSortOrder);
          }}
          className="w-[60px] text-center text-xs font-bold flex"
        >
          Job Ad
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">
          {row.original.jobAdCredits}
        </div>
      ),
    },
    {
      accessorKey: "scoutEmailCredits",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("scoutEmailCredits");
            setSortOrder(newSortOrder);
          }}
          className="w-[60px] text-center text-xs font-bold flex"
        >
          Scout
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">
          {row.original.scoutEmailCredits}
        </div>
      ),
    },
    {
      accessorKey: "bannerAdCredits",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("bannerAdCredits");
            setSortOrder(newSortOrder);
          }}
          className="w-[60px] text-center text-xs font-bold flex"
        >
          Banner
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">
          {row.original.bannerAdCredits}
        </div>
      ),
    },
    {
      accessorKey: "videoAdCredits",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("videoAdCredits");
            setSortOrder(newSortOrder);
          }}
          className="w-[60px] text-center text-xs font-bold flex"
        >
          Video
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">
          {row.original.videoAdCredits}
        </div>
      ),
    },
    {
      accessorKey: "packageValidityInMonths",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("packageValidityInMonths");
            setSortOrder(newSortOrder);
          }}
          className="w-[60px] text-center text-xs font-bold flex"
        >
          Validity
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => (
        <div className="w-[50px] text-center text-xs">
          {row.original.packageValidityInMonths}
        </div>
      ),
    },
    {
      accessorKey: "newPrice",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("newPrice");
            setSortOrder(newSortOrder);
          }}
          className="w-[120px] text-center text-xs font-bold flex"
        >
          Amount Incl. VAT
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        return (
          <div className="w-[110px] text-center text-xs">
            {"₱ " +
              row.original.newPrice.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
          </div>
        );
      },
    },

    {
      accessorKey: "isExpired",
      header: ({ column }) => (
        <Label
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("PromoEndDate");
            setSortOrder(newSortOrder);
          }}
          className="w-[100px] text-center text-xs font-bold flex"
        >
          Status
          <ArrowUpDown className="h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const status = row.original.isExpired;
        if (status == "Expired") {
          return (
            <div
              className="w-[100px] text-center text-xs font-bold rounded p-1 px-2
              bg-red-100 text-red-800 border border-red-400"
            >
              Expired
            </div>
          );
        } else {
          return (
            <div
              className="w-[100px] text-center text-xs font-bold rounded p-1 px-2
              bg-yellow-100 text-yellow-800 border border-yellow-400"
            >
              Deactivated
            </div>
          );
        }
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center font-bold text-xs">Action</div>,
      cell: ({ row }) => {
        const accountRow = row.original;
        return (
          <div className="flex justify-center items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                setIsReactivateDialog(!openReactivateDialog);
                setPackage(accountRow);
              }}
            >
              Reactivate
            </Button>
          </div>
        );
      },
    },
  ];

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
  };

  return (
    <>
      <ScrollArea className="h-auto overflow-y-auto pr-1">
        <div>
          <div className="flex justify-between items-start p-1">
            <h3 className="text-xl font-semibold mb-4">
              Active Campaign (Limited Time Offer!)
            </h3>
            <Button
              onClick={() => {
                setIsCreateCampaignOpen(true);
              }}
            >
              Create Campaign
            </Button>
          </div>
          <div>
            {isLoadingActive ? (
              <div className="text-center">Loading...</div>
            ) : allPackages.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {allPackages.map((pkg) => (
                  <Card
                    key={pkg.specialCampaignId}
                    // className="shadow-lg rounded-lg hover:border-yellow-300 hover:shadow-md hover:shadow-yellow-200"
                    className="rounded-lg hover:z-10 transform transition-transform duration-300 hover:scale-103 hover:border-yellow-500 hover:border-[2px]"
                  >
                    <CardHeader className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className=" text-[14px] font-bold tracking-tight">
                            {pkg.promoTitle}
                          </h3>
                          <CardDescription className="italic text-[10px]">
                            Expiry: {formatDate(pkg.promoEndDate)} at{" "}
                            {format(pkg.promoEndDate, "hh:mm a")}
                          </CardDescription>
                        </div>
                        <span className="text-[15px] font-semibold">
                          ₱{formatNumber(pkg.newPrice)}
                        </span>
                      </div>
                    </CardHeader>

                    <CardContent className="flex gap-5 justify-start">
                      {" "}
                      {/**justify-center */}
                      <ul className="space-y-2 list-none text-sm text-gray-700">
                        <li className="flex items-center gap-2">
                          <Briefcase size={20} className="text-purple-500" />
                          <span className="text-[12px] font-semibold">
                            {pkg.jobAdCredits} Job Ads
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Mail size={20} className="text-green-500" />
                          <span className="text-[12px] font-semibold">
                            {pkg.scoutEmailCredits} Scout Emails
                          </span>
                        </li>
                        {/* </ul>
                      <ul className="space-y-2 list-none text-sm text-gray-700"> */}
                        <li className="flex items-center gap-2">
                          <Video size={20} className="text-red-500" />
                          <span className="text-[12px] font-semibold">
                            {pkg.videoAdCredits} Video Ads
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <BetweenHorizontalEnd
                            size={20}
                            className="text-yellow-500"
                          />
                          <span className="text-[12px] font-semibold">
                            {pkg.bannerAdCredits} Banner Ads
                          </span>
                        </li>
                      </ul>
                    </CardContent>

                    <CardFooter className="justify-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setIsOpen(true);
                          setPackage(pkg);
                        }}
                        className="w-[30%] text-xs"
                      >
                        Update
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          setIsRemoveDialog(true);
                          setcampaignId(pkg.specialCampaignId);
                        }}
                        className="w-[30%] text-[12px]"
                      >
                        Deactivate
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No packages available.</p>
            )}
          </div>

          <h3 className="text-2xl font-bold tracking-tight mt-5 mb-5">
            Campaign History
          </h3>
          <div className="flex gap-2">
            <Input
              placeholder="Filter campaign name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleButtonClick();
                }
              }}
              className="w-[300px] rounded text-primary"
            />
            <Button onClick={handleButtonClick} disabled={isLoadingDataHistory}>
              Search <Search />
            </Button>
          </div>
          <div className="admin-table-wrapper mt-3">
            <div className="admin-table">
              <DataTableAdmin
                data={dataHistory?.items || []}
                columns={columns}
                isLoading={isLoadingDataHistory}
                pagination={{
                  pageSize: dataHistory?.pageSize || 10,
                  pageIndex: (dataHistory?.pageNumber ?? 1) - 1,
                  pageCount: dataHistory?.totalPages || 1,
                  hasNextPage: dataHistory?.hasNextPage || false,
                  hasPreviousPage: dataHistory?.hasPreviousPage || false,
                }}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setPage(1);
                }}
                onPageIndexChange={(newPageIndex) => {
                  setPage(newPageIndex + 1);
                }}
                tableHeight={null} // tableHeight={"h-[calc(85vh-390px)]"}
                sorting={undefined}
                pageCount={dataHistory?.totalPages ?? 1}
                onSortingChange={function (sorting: any): void {
                  throw new Error("Function not implemented.");
                }}
              />
            </div>
          </div>

          <UpdateSpecialCampaignDialog
            open={open}
            isOpen={setIsOpen}
            packageData={packageData}
          />
          <RemoveCampaignAlertDialog
            open={openRemoveDialog}
            onOpenChange={setIsRemoveDialog}
            campaignId={campaignId}
          />
          <CreateSpecialCampaignDialog
            open={openCreateCampaign}
            isOpen={setIsCreateCampaignOpen}
          />
          <ReactivateCampaignDialog
            open={openReactivateDialog}
            isOpen={setIsReactivateDialog}
            packageData={packageData}
          />
        </div>
      </ScrollArea>

      <LoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
        title="Login to Special Campaign"
      />
    </>
  );
};

export default SpecialCampaign;
