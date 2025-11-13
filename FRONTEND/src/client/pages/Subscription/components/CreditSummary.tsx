import DataTable from "@/client/shared/DataTable";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableCell,
  TableFooter,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/helpers/dateFormatter";
import {
  IActivateCredit,
  ICredit,
} from "@/models/clientModels/Credits/ICredit";
import { IPaginatedQueryParams } from "@/models/clientModels/queryModel/IPaginatedQueryModel";
import { _creditService } from "@/services/client/Credit/CreditService";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ActivationCalendar from "../../BuyPackage/components/ActivationCalendar";
import ConfirmActivationAlertDialog from "./ConfirmActivationDialog";
import { toast } from "sonner";

type Props = {};

const CreditSummary = (props: Props) => {
  const navigate = useNavigate();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isOpenConfirmActivationDialog, setIsOpenConfirmActivationDialog] =
    useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedCreditId, setSelectedCreditId] = useState<number>(0);
  const [isLoaded, setisLoaded] = useState(false);
  const [queryParams, setQueryParams] = useState<IPaginatedQueryParams>({
    searchTerm: "",
    pageSize: parseInt(localStorage.getItem("pageSize") || "10", 10),
    pageNumber: parseInt(localStorage.getItem("pageNumber") || "1", 10),
    sortOrder: "desc",
    sortBy: "",
  });

  const [activeCreditsComputation, setActiveCreditsComputation] = useState<{
    jobAdCredits: number;
    scoutEmailCredits: number;
    bannerAdCredits: number;
    videoAdCredits: number;
  }>();

  // Fetch all credits that are not expired
  const {
    data: credits,
    isLoading,
    error,
    refetch: refetchCredits,
  } = useQuery({
    queryKey: ["credits", queryParams],
    queryFn: () => _creditService.getCredits(queryParams),
    refetchOnWindowFocus: false,
  });

  const activeCredits = useQuery({
    queryKey: ["active-credits"],
    queryFn: () => _creditService.getActiveCredits(),
    enabled: !!isLoading,
  });
  console.log("activeCredits", activeCredits.data);
  // for total active credits computation
  useEffect(() => {
    if (activeCredits.data) {
      let jobAdCreditCount = 0;
      let scoutEmailCreditCount = 0;
      let bannerAdCreditCount = 0;
      let videoAdCreditCount = 0;

      // activeCredits.data.forEach((ac) => {
      //   jobAdCreditCount = ac.remainingJobAdCredits;
      //   scoutEmailCreditCount = ac.remainingScoutEmailCredits;
      //   bannerAdCreditCount = ac.remainingBannerAdCredits;
      //   videoAdCreditCount = ac.remainingVideoAdCredits;
      // });
      activeCredits.data.forEach((ac) => {
        jobAdCreditCount += ac.jobAdCredits;
        scoutEmailCreditCount += ac.scoutEmailCredits;
        bannerAdCreditCount += ac.bannerAdCredits;
        videoAdCreditCount += ac.videoAdCredits;
      });

      setActiveCreditsComputation({
        jobAdCredits: jobAdCreditCount,
        scoutEmailCredits: scoutEmailCreditCount,
        bannerAdCredits: bannerAdCreditCount,
        videoAdCredits: videoAdCreditCount,
      });

      if (credits) {
        setQueryParams((prev) => ({
          ...prev,
          pageNumber: credits.pageNumber,
          pageSize: credits.pageSize,
        }));
        localStorage.removeItem("pageNumber");
        localStorage.removeItem("pageSize");
      }
    }
  }, [credits]);

  // Check if credits are active
  const isCreditsActive = (creditStartDate: string) => {
    const startDate = new Date(creditStartDate);
    return startDate <= new Date();
  };

  // Check if all credits are empty
  const areAllCreditsEmpty = (credits: ICredit) => {
    return (
      credits.jobAdCredits == 0 &&
      credits.bannerAdCredits == 0 &&
      credits.scoutEmailCredits == 0 &&
      credits.videoAdCredits == 0
    );
  };

  // Conditionally render the status of the credits
  const getCreditStatus = (credits: ICredit) => {
    if (!credits.startDate) {
      return (
        <Badge
          className="bg-red-500 hover:bg-red-600 text-center cursor-pointer"
          onClick={() => {
            setIsDatePickerOpen(true);
            setSelectedCreditId(credits.id);
          }}
        >
          Activate
        </Badge>
      );
    }
    if (isCreditsActive(credits.startDate)) {
      if (areAllCreditsEmpty(credits)) {
        return (
          <Badge className="bg-slate-600 hover:bg-slate-700 text-center">
            Empty
          </Badge>
        );
      } else {
        return (
          <Badge className="bg-green-700 hover:bg-green-700 text-center">
            Active
          </Badge>
        );
      }
    } else {
      return (
        <Badge className="bg-sky-600 hover:bg-sky-700 text-center">
          Not yet active
        </Badge>
      );
    }
  };

  const handleSelectActivationDate = async (selectedDate: Date) => {
    setIsDatePickerOpen(false);

    selectedDate.setMinutes(
      selectedDate.getMinutes() - selectedDate.getTimezoneOffset()
    );
    setSelectedDate(selectedDate);
    setIsOpenConfirmActivationDialog(true);
  };

  const confirmActivation = () => {
    if (selectedDate) {
      const activateCredit: IActivateCredit = {
        id: selectedCreditId,
        activationDate: selectedDate,
      };

      mutation.mutate(activateCredit);
    }
  };

  const mutation = useMutation({
    mutationFn: _creditService.activateCredit,
    onMutate: () => {
      toast.loading("Activating credits...", {
        id: "credits-activation",
      });
    },
    onSuccess: async (response) => {
      toast.dismiss("credits-activation");
      toast.success("Credit successfully activated");
      activeCredits.refetch();
      refetchCredits();
      setIsDatePickerOpen(false);
      setIsOpenConfirmActivationDialog(false);
    },
    onError: (error: any) => {
      toast.dismiss("credits-activation");
      toast.error(`Error occurred: ${error.response.data}`);
      setIsDatePickerOpen(false);
      setIsOpenConfirmActivationDialog(false);
    },
  });

  const columnDef: ColumnDef<ICredit>[] = [
    {
      accessorKey: "orderType",
      header: () => <p>Purchase Type</p>,
      cell: ({ row }) => (
        <Link
          to={`/client/orders/${row.original.order.id}?pageNum=${queryParams.pageNumber}&pageSize=${queryParams.pageSize}`}
          className="flex justify-start text-sky-700 underline text-sm"
        >
          {row.original.order.type}
        </Link>
      ),
    },
    {
      accessorKey: "jobAdsRemaining",
      header: () => <p className="text-center">Job Ads Remaining</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          {row.original.jobAdCredits - row.original.consumedJobAdCredits}
        </div>
      ),
    },
    {
      accessorKey: "scoutEmailRemaining",
      header: () => <p className="text-center">Scout Email Remaining</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          {row.original.scoutEmailCredits -
            row.original.consumedScoutEmailCredits}
        </div>
      ),
    },
    {
      accessorKey: "bannerAdsRemaining",
      header: () => <p className="text-center">Banner Ads Remaining</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          {row.original.bannerAdCredits - row.original.consumedBannerAdCredits}
        </div>
      ),
    },
    {
      accessorKey: "videoAdsRemaining",
      header: () => <p className="text-center">Video Ads Remaining</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          {row.original.videoAdCredits - row.original.consumedVideoAdCredits}
        </div>
      ),
    },
    {
      accessorKey: "startDate",
      header: () => <p className="text-center">Start Date</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          <p>{formatDate(row.original.startDate)}</p>
        </div>
      ),
    },
    {
      accessorKey: "endDate",
      header: () => <p className="text-center">End Date</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          <p>{formatDate(row.original.endDate)}</p>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <p className="text-center">Status</p>,
      cell: ({ row }) => (
        <div className="flex justify-center text-sm">
          {getCreditStatus(row.original)}
        </div>
      ),
    },
  ];

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const handleOnPageIndexChange = (updatedPageNumber: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageNumber });
  };

  return (
    <div className="space-y-1 pt-3">
      {/* <div className="flex justify-end gap-x-5 ">
        <Button
          size={"sm"}
          variant={"outline"}
          onClick={() => navigate("/client/orders")}
        >
          <ReceiptText /> View Paid Orders
        </Button>
        <Button
          size={"sm"}
          variant={"outline"}
          onClick={() => navigate("/client/subscriptions/credit-history")}
        >
          <History /> View Credit Consumption History
        </Button>
      </div> */}

      <div className="px-2 py-3 ">
        <DataTable
          data={credits != null ? credits.items : []}
          columns={columnDef}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
          }}
          sorting={undefined}
          pagination={{
            pageSize: credits != null ? queryParams?.pageSize : 10,
            pageIndex: credits != null ? credits?.pageNumber : 1,
            pageCount: credits != null ? credits?.totalPages : 1,
            hasNextPage: credits != null ? credits?.hasNextPage : false,
            hasPreviousPage: credits != null ? credits?.hasPreviousPage : false,
          }}
          pageCount={0}
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handleOnPageIndexChange}
          tableHeight={"md:h-[calc(100vh-420px)]"}
        />
      </div>
      <Table className="border border-border ">
        <TableHeader>
          <TableRow>
            <TableCell className="font-medium text-center"></TableCell>
            <TableCell className="text-center">Job Ads Remaining</TableCell>
            <TableCell className="text-center">Scout Email Remaining</TableCell>

            <TableCell className="text-center">Banner Ads Remaining</TableCell>
            <TableCell className="text-center">Video Ads Remaining</TableCell>
            <TableCell className="text-center"></TableCell>
            <TableCell className="text-center"></TableCell>
            <TableCell className="text-center"></TableCell>
          </TableRow>
        </TableHeader>
        <TableFooter>
          <TableRow className="bg-green-100">
            <TableCell className="text-base font-bold text-center text-green-800">
              Total Active Credits
            </TableCell>
            <TableCell className="text-base font-bold text-center text-green-800">
              {activeCreditsComputation?.jobAdCredits}
            </TableCell>
            <TableCell className="text-base font-bold text-center text-green-800">
              {activeCreditsComputation?.scoutEmailCredits}
            </TableCell>
            <TableCell className="text-base font-bold text-center text-green-800">
              {activeCreditsComputation?.bannerAdCredits}
            </TableCell>
            <TableCell className="text-base font-bold text-center text-green-800">
              {activeCreditsComputation?.videoAdCredits}
            </TableCell>
            <TableCell className="text-base font-bold text-center text-green-800"></TableCell>
            <TableCell className="text-base font-bold text-center text-green-800"></TableCell>
            <TableCell className="text-base font-bold text-center text-green-800"></TableCell>
          </TableRow>
        </TableFooter>
      </Table>

      {isDatePickerOpen && (
        <ActivationCalendar
          isOpen={isDatePickerOpen}
          onOpenChange={setIsDatePickerOpen}
          onSelectDate={handleSelectActivationDate}
        />
      )}

      {isOpenConfirmActivationDialog && (
        <ConfirmActivationAlertDialog
          isOpen={isOpenConfirmActivationDialog}
          onOpenChange={setIsOpenConfirmActivationDialog}
          onConfirm={() => {
            confirmActivation();
          }}
        />
      )}
    </div>
  );
};

export default CreditSummary;
