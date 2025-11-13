import { ICreditHistoryQueryModel } from "@/models/clientModels/Credits/ICreditHistoryQueryModel";
import { _creditService } from "@/services/client/Credit/CreditService";
import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/helpers/dateFormatter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ICreditHistoryResponse } from "@/models/clientModels/Credits/ICreditHistory";
import { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/client/shared/DataTable";

import { Filter, FilterX } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import {
  Table,
  TableCell,
  TableFooter,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = {};

const CreditConsumptionHistory = (props: Props) => {
  const navigate = useNavigate();
  // state for query parameters
  const [queryParams, setQueryParams] = useState<ICreditHistoryQueryModel>({
    searchTerm: "",
    creditTypeUsed: "All",
    purchasedUsed: "All",
    consumedOn: "All",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "",
    sortOrder: "desc",
  });

  // Fetch credits consumption history
  const {
    data: creditConsumptionHistory,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _creditService.getCreditsConsumedHistory(queryParams),
    queryKey: ["creditConsumptionHistory", queryParams],
    refetchOnWindowFocus: false,
  });

  // handle state change for page size and page index
  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const handleOnPageIndexChange = (updatedPageNumber: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageNumber });
  };

  // fetch filter options from API
  const {
    data: filterOptions,
    isLoading: isFiltersLoading,
    error: errorOnFilters,
  } = useQuery({
    queryFn: () => _creditService.getCreditsConsumedHistoryFilters(),
    queryKey: ["filterOptions"],
    refetchOnWindowFocus: false,
  });

  // fetch credits consumption summary
  const {
    data: consumptionSummary,
    isLoading: isConsumptionSummaryLoading,
    error: errorOnConsumptionSummary,
  } = useQuery({
    queryFn: () => _creditService.getCreditsConsumedSummary(),
    queryKey: ["consumptionSummary"],
    refetchOnWindowFocus: false,
  });

  // table definition
  const columnDef: ColumnDef<ICreditHistoryResponse>[] = [
    {
      accessorKey: "creditType",
      header: () => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant={"ghost"}>
                Credit Type
                {queryParams.creditTypeUsed != "All" ? <FilterX /> : <Filter />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="right"
              align="start"
              className="w-[40px]"
            >
              <DropdownMenuRadioGroup
                value={queryParams.creditTypeUsed}
                onValueChange={(val: string) =>
                  setQueryParams((prev) => ({
                    ...prev,
                    creditTypeUsed: val,
                    pageNumber: 1,
                  }))
                }
              >
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="JobAd">
                  JobAd
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="ScoutEmail">
                  ScoutEmail
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="BannerAd">
                  BannerAd
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="VideoAd">
                  VideoAd
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      cell: ({ row }) => (
        <p className="text-center">{row.original.creditType}</p>
      ),
    },
    {
      accessorKey: "orderType",
      header: () => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant={"ghost"}>
                Purchased Used
                {queryParams.purchasedUsed != "All" ? <FilterX /> : <Filter />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start">
              <DropdownMenuRadioGroup
                value={queryParams.purchasedUsed}
                onValueChange={(val: string) =>
                  setQueryParams((prev) => ({
                    ...prev,
                    purchasedUsed: val,
                    pageNumber: 1,
                  }))
                }
              >
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                {filterOptions != null && filterOptions.purchasedUsed
                  ? filterOptions.purchasedUsed.map((option) => (
                      <DropdownMenuRadioItem value={option}>
                        {option}
                      </DropdownMenuRadioItem>
                    ))
                  : null}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      cell: ({ row }) => (
        <p className="text-center">{row.original.orderType}</p>
      ),
    },
    {
      accessorKey: "qty",
      header: () => <p className="text-center">Qty</p>,
      cell: ({ row }) => (
        <div className=" p-1 rounded">
          <p className="font-bold text-red-800 text-center">
            - {row.original.qty}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "createDate",
      header: () => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant={"ghost"}>
                Consumed On{" "}
                {queryParams.consumedOn != "All" ? <FilterX /> : <Filter />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start">
              <DropdownMenuRadioGroup
                value={queryParams.consumedOn}
                onValueChange={(val: string) =>
                  setQueryParams((prev) => ({
                    ...prev,
                    consumedOn: val,
                    pageNumber: 1,
                  }))
                }
              >
                <DropdownMenuRadioItem value="All">All</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="This week">
                  This week
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="This past two weeks">
                  This past two weeks
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="This month">
                  This month
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
      cell: ({ row }) => (
        <p className="text-center">{formatDate(row.original.createDate)}</p>
      ),
    },
  ];

  return (
    <div className="space-y-3 p-4">
      <div className="flex justify-between">
        <h2 className="font-semibold text-xl">Credit Consumption History</h2>
        <Button
          size={"sm"}
          variant={"outline"}
          onClick={() => navigate("/client/subscriptions/credits")}
        >
          View My Credits
        </Button>
      </div>
      <div className="px-2 py-5 ">
        <DataTable
          data={
            creditConsumptionHistory != null
              ? creditConsumptionHistory.items
              : []
          }
          columns={columnDef}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            console.warn("Nothing to sort");
          }}
          sorting={undefined}
          pagination={{
            pageSize:
              creditConsumptionHistory?.pageSize != null
                ? creditConsumptionHistory.pageSize
                : 1,
            pageIndex:
              creditConsumptionHistory?.pageNumber != null
                ? creditConsumptionHistory.pageNumber
                : 1,
            pageCount:
              creditConsumptionHistory?.totalPages != null
                ? creditConsumptionHistory.totalPages
                : 1,
            hasNextPage: creditConsumptionHistory?.hasNextPage
              ? creditConsumptionHistory.hasNextPage
              : false,
            hasPreviousPage: creditConsumptionHistory?.hasPreviousPage
              ? creditConsumptionHistory.hasPreviousPage
              : false,
          }}
          pageCount={
            creditConsumptionHistory?.totalPages != null
              ? creditConsumptionHistory.totalPages
              : 0
          }
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handleOnPageIndexChange}
          tableHeight={"h-[calc(70vh)"}
        />

        {consumptionSummary && (
          <Table className="border border-border mt-7">
            <TableHeader>
              <TableRow>
                <TableCell className="font-medium text-center"></TableCell>
                <TableCell className="text-center">
                  Job Ads Consumption
                </TableCell>
                <TableCell className="text-center">
                  Scout Email Consumption
                </TableCell>

                <TableCell className="text-center">
                  Banner Ads Consumption
                </TableCell>
                <TableCell className="text-center">
                  Video Ads Consumption
                </TableCell>
                <TableCell className="text-center"></TableCell>
                <TableCell className="text-center"></TableCell>
                <TableCell className="text-center"></TableCell>
              </TableRow>
            </TableHeader>
            <TableFooter>
              <TableRow className="bg-yellow-100">
                <TableCell className="text-base font-bold text-center text-yellow-800">
                  Total Credits Consumed
                </TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800">
                  {consumptionSummary.jobAdCreditsConsumed}
                </TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800">
                  {consumptionSummary.scoutEmailCreditsConsumed}
                </TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800">
                  {consumptionSummary.bannerAdCreditsConsumed}
                </TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800">
                  {consumptionSummary.videoAdCreditsConsumed}
                </TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800"></TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800"></TableCell>
                <TableCell className="text-base font-bold text-center text-yellow-800"></TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        )}

        {/* <Table className="border border-border h-[250px]">
          <TableCaption>
            A list of your credits consumption history
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="text-left">Credit Type</TableHead>

              <TableHead className="text-center">Purchased Used</TableHead>

              <TableHead className="text-center">Qty</TableHead>

              <TableHead className="text-center">Deducted On</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}

            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
            {creditConsumptionHistory &&
              creditConsumptionHistory.items.map((credits, index) => (
                <TableRow key={credits.id} className="">
                  <TableCell className="w-[200px] text-left font-medium">
                    {credits.creditType}
                  </TableCell>

                  <TableCell className="text-center">
                    {credits.orderType}
                  </TableCell>

                  <TableCell className="flex justify-center">
                    <div className="bg-red-200 w-fit p-1 rounded">
                      <p className="font-bold text-red-800">- {credits.qty}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-center">
                    {formatDate(credits.createDate)}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table> */}
      </div>
    </div>
  );
};

export default CreditConsumptionHistory;
