import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpDown, Pencil } from "lucide-react";
import { useState } from "react";
import DataTableAdmin from "@/admin/shared/DataTableAdmin";

import { ColumnDef } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { IVoucherPromoCode } from "@/models/adminModels/IVoucherPromocode";
import { getVoucherPromoCodeCampaign } from "@/services/admin/SpecialCampaign/Voucher-PromoCode-Campaign-service";
import { Search } from "@mui/icons-material";
import CreateVoucherPromoCode from "./components/CreateVoucher&PromoCode";
import PromoCodeAlertDialog from "./components/PromoCodeAlertDialog";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UpdateVoucherPromoCode from "./components/UpdateVoucher&Promocode";
import LoginDialog from "@/admin/shared/LoginDialog";
import { Label } from "@/components/ui/label";
const VoucherPromocode = () => {
  const [isActive, setisActive] = useState<string>("");
  const [promoCodeID, setpromoCodeID] = useState<number>(0);
  const [voucherPromoCode, setvoucherPromoCode] = useState<IVoucherPromoCode>();
  const [openAlertDialog, setopenAlertDialog] = useState<boolean>(false);
  const [openCreateCampaign, setIsCreateCampaignOpen] =
    useState<boolean>(false);
  const [openUpdateVoucherPromoCode, setIsUpdateVoucherPromoCodeOpen] =
    useState<boolean>(false);
  const [alertMessage, setalertMessage] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string>("IsActive");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [triggerQuery, setTriggerQuery] = useState(false);
  const [confirmResolve, setConfirmResolve] = useState<
    ((confirmed: boolean) => void) | null
  >(null);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(true);
  const { data, isLoading, refetch } = useQuery({
    queryKey: [
      "PromoCodeVoucherData",
      page,
      pageSize,
      sortBy,
      sortOrder,
      searchTerm,
    ],
    queryFn: () =>
      getVoucherPromoCodeCampaign({
        page: page,
        pageSize: pageSize,
        sortBy: sortBy,
        sortOrder: sortOrder,
        searchTerm: searchTerm,
      }),
    staleTime: 5000,
    enabled: searchTerm === "",
  });

  console.log(data, "Voucher");

  const handleButtonClick = () => {
    console.log(searchTerm, "Search Term");
    if (searchTerm.trim()) {
      setTriggerQuery(true);
      refetch();
    } else {
      setTriggerQuery(false);
      toast.warning("Please enter a search PromoCode.");
    }
  };

  const columns: ColumnDef<IVoucherPromoCode, unknown>[] = [
    {
      id: "no",
      header: "No.",
      cell: ({ row }) => (page - 1) * pageSize + (row.index + 1),
    },
    {
      accessorKey: "promoType",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("promoType");
            setSortOrder(newSortOrder);
          }}
        >
          Promo Type
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "code",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("code");
            setSortOrder(newSortOrder);
          }}
        >
          Code
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "description",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("description");
            setSortOrder(newSortOrder);
          }}
        >
          Description
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "discountType",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("discountType");
            setSortOrder(newSortOrder);
          }}
        >
          Discount Type
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
    },
    {
      accessorKey: "promoAmount",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("promoAmount");
            setSortOrder(newSortOrder);
          }}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        if (row.original.discountType == "Percentage") {
          return row.original.promoAmount.toLocaleString("en-PH", {}) + "%";
        } else {
          return (
            "₱ " +
            row.original.promoAmount.toLocaleString("en-PH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          );
        }
      },
    },
    {
      accessorKey: "startDate",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("startDate");
            setSortOrder(newSortOrder);
          }}
        >
          Start Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.startDate);
        return format(date, "MMM-dd-yyyy");
      },
    },
    {
      accessorKey: "endDate",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("endDate");
            setSortOrder(newSortOrder);
          }}
        >
          End Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.endDate);
        return format(date, "MMM-dd-yyyy");
      },
    },
    {
      accessorKey: "isActive",
      header: ({ column }) => (
        <Label
          className="flex"
          onClick={() => {
            const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
            setSortBy("isActive");
            setSortOrder(newSortOrder);
          }}
        >
          Status
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Label>
      ),
      cell: ({ row }) => {
        const status = row.original.isActive;
        return status == "1" ? (
          <div
            className="w-[65px] text-xs font-semibold rounded p-1 px-2
            bg-blue-100 text-blue-800 border border-blue-400 text-center"
          >
            Active
          </div>
        ) : (
          <div
            className="w-[65px] text-xs font-semibold rounded p-1 px-2
            bg-red-100 text-red-800 border border-red-400 text-center"
          >
            Inactive
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">Action</div>,
      cell: ({ row }) => {
        const accountRow = row.original;
        const status = accountRow.isActive;
        let promoNaming = accountRow.promoType;
        var btnNaming = "";
        if (status) btnNaming = "Deactivate";
        else btnNaming = "Activate";

        return (
          <div className="flex justify-center items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    variant={status ? "destructive" : "default"}
                    className={status ? "w-[85px]" : "w-[85px]"}
                    onClick={() => {
                      setopenAlertDialog(!openAlertDialog);
                      setisActive(accountRow.isActive);
                      setpromoCodeID(accountRow.promoID);
                      setalertMessage(
                        `Are you sure you want to ${
                          status ? "Deactivate" : "Activate"
                        } this ${promoNaming}?`
                      );
                    }}
                  >
                    {btnNaming}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Status</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      console.log("To be updated", accountRow);
                      setIsUpdateVoucherPromoCodeOpen(
                        !openUpdateVoucherPromoCode
                      );
                      setvoucherPromoCode(accountRow);
                    }}
                  >
                    <Pencil size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Update Info</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    },
  ];

  const handleConfirm = (confirmed: boolean) => {
    console.log("User confirmed:", confirmed);
    if (confirmResolve) {
      confirmResolve(confirmed);
      setConfirmResolve(null);
    }
    setopenAlertDialog(false);
  };

  console.log("data", data);
  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Voucher and PromoCode</h2>
      <div className="flex justify-between items-center">
        <div className="flex gap-2 mb-2">
          <Input
            placeholder="Filter keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleButtonClick();
              }
            }}
            className="w-[300px] rounded text-primary"
          />
          <Button onClick={handleButtonClick} disabled={isLoading}>
            Search <Search />
          </Button>
        </div>
        <div className="flex justify-between items-start p-1 mb-2">
          <Button
            onClick={() => {
              setIsCreateCampaignOpen(!openCreateCampaign);
            }}
          >
            Add New Promo
          </Button>
        </div>
      </div>
      <div className="admin-table-wrapper">
        <div className="admin-table">
          <DataTableAdmin
            data={data?.items || []}
            columns={columns}
            isLoading={isLoading}
            pagination={{
              pageSize: data?.pageSize || 10,
              pageIndex: (data?.pageNumber ?? 1) - 1,
              pageCount: data?.totalPages || 1,
              hasNextPage: data?.hasNextPage || false,
              hasPreviousPage: data?.hasPreviousPage || false,
            }}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(1);
            }}
            onPageIndexChange={(newPageIndex) => {
              setPage(newPageIndex + 1);
            }}
            sorting={undefined}
            pageCount={data?.totalPages ?? 1}
            tableHeight={null}
            onSortingChange={function (sorting: any): void {
              throw new Error("Function not implemented.");
            }}
          />
        </div>
      </div>

      <CreateVoucherPromoCode
        open={openCreateCampaign}
        isOpen={setIsCreateCampaignOpen}
      />
      <PromoCodeAlertDialog
        isOpen={openAlertDialog}
        onOpenChange={setopenAlertDialog}
        onConfirm={handleConfirm}
        alertMessage={alertMessage}
        isActive={isActive}
        promoCodeID={promoCodeID}
      />
      <UpdateVoucherPromoCode
        open={openUpdateVoucherPromoCode}
        isOpen={setIsUpdateVoucherPromoCodeOpen}
        voucherPromoCode={voucherPromoCode}
      />
      <LoginDialog
        open={isLoginDialogOpen}
        onOpenChange={setIsLoginDialogOpen}
        title="Login to Voucher and PromoCode"
      />
    </div>
  );
};

export default VoucherPromocode;
