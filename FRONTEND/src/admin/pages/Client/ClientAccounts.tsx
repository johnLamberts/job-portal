// type Props = {}
import { ColumnDef } from "@tanstack/react-table";
import { Client } from "@/models/clientModels/Client";
// import { fetchClients } from "@/services/clientService";
// import { useQuery } from "react-query";

import { Button } from "@/components/ui/button";

import { useState } from "react";
import { Input } from "@/components/ui/input";

import DataTable from "@/admin/shared/DataTable";
import ClientDetailsDialog from "./components/ClientDetailsDialog";

import { Checkbox } from "@/components/ui/checkbox";
import { formatDate } from "@/helpers/dateFormatter";

const ClientAccounts = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState({ id: "companyName", desc: true });

  //Filters
  const [isVerifiedFilter, setIsVerifiedFilter] = useState<string | undefined>(
    undefined
  );

  // Fetch data with pagination and sorting
  //  const { data:clients, isLoading, error } = useQuery(
  //   ["clients", pagination, sorting],
  //   () => fetchClients() // Adjust the API call to include sorting
  // );

  //  // Fetch data with pagination and sorting
  //  const { data, isLoading, error } = useQuery(
  //   ["clients", pagination, sorting],
  //   () => fetchClients(pagination, sorting) // Adjust the API call to include sorting
  // );

  // api.ts -> Will use this for api call in future implementation
  // export const fetchClients = async (pagination: { pageIndex: number; pageSize: number }, sorting: { id: string; desc: boolean }[]) => {
  //   const response = await fetch(`/api/clients?pageIndex=${pagination.pageIndex}&pageSize=${pagination.pageSize}&sortBy=${sorting[0]?.id}&sortOrder=${sorting[0]?.desc ? 'desc' : 'asc'}`);
  //   if (!response.ok) {
  //     throw new Error('Network response was not ok');
  //   }
  //   return response.json(); // Assuming the response structure is JSON
  // };

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isDialogOpen, setDialogOpen] = useState<boolean>(false);
  const [isAccountVerifyDialogOpen, setIsAccountVerifyDialogOpen] =
    useState<boolean>(false);

  const [isRowSelected, setIsRowSelected] = useState(false);

  const clients: Client[] = [
    {
      id: 1,
      appUserInfo: {
        representative: "Alice Brown",
        email: "alice@techinnovators.com",
        roleId: 2,
        phoneNumber: "+639123456789", // Philippines
      },
      companyName: "Tech Innovators",
      industry: "Technology",
      address: "123 Innovation Drive, Makati City",
      country: "Philippines",
      freeTrial: "Active",
      package: "Not Availed",
      packageValidity: "Not Availed",
      dateAvailed: "10/01/2024",
      dateExpired: "10/31/2024",
      isVerified: false,
      status: "active",
    },
    {
      id: 2,
      appUserInfo: {
        representative: "John Smith",
        email: "john@healthplus.com",
        roleId: 2,
        phoneNumber: "+81312345678", // Japan
      },
      companyName: "HealthPlus Corp.",
      industry: "Healthcare",
      address: "Tokyo Medical Plaza, Shibuya",
      country: "Japan",
      freeTrial: "Expired",
      package: "Standard",
      packageValidity: "3 months",
      dateAvailed: "07/15/2024",
      dateExpired: "10/15/2024",
      isVerified: true,
      status: "expired",
    },
    {
      id: 3,
      appUserInfo: {
        representative: "Laura Green",
        email: "laura@greenearth.com",
        roleId: 2,
        phoneNumber: "+6587654321", // Singapore
      },
      companyName: "Green Earth",
      industry: "Environmental",
      address: "88 Eco Road, Singapore",
      country: "Singapore",
      freeTrial: "Expired",
      package: "Premium",
      packageValidity: "6 months",
      dateAvailed: "06/01/2024",
      dateExpired: "12/01/2024",
      isVerified: false,
      status: "active",
    },
    {
      id: 4,
      appUserInfo: {
        representative: "Michael Ross",
        email: "michael@foodworld.com",
        roleId: 2,
        phoneNumber: "+628123456789", // Indonesia
      },
      companyName: "FoodWorld Ltd.",
      industry: "Food & Beverage",
      address: "77 Gourmet Street, Jakarta",
      country: "Indonesia",
      freeTrial: "Not Availed",
      package: "Basic",
      packageValidity: "1 month",
      dateAvailed: "10/01/2024",
      dateExpired: "11/01/2024",
      isVerified: true,
      status: "active",
    },
    {
      id: 5,
      appUserInfo: {
        representative: "Sophie Turner",
        email: "sophie@fintrust.com",
        roleId: 2,
        phoneNumber: "+85291234567", // Hong Kong
      },
      companyName: "FinanceTrust",
      industry: "Financial Services",
      address: "200 Wealth Blvd, Central District",
      country: "Hong Kong",
      freeTrial: "Active",
      package: "Not Availed",
      packageValidity: "Not Availed",
      dateAvailed: "10/10/2024",
      dateExpired: "11/09/2024",
      isVerified: false,
      status: "active",
    },
    {
      id: 6,
      appUserInfo: {
        representative: "Ben Williams",
        email: "ben@buildco.com",
        roleId: 2,
        phoneNumber: "+911234567890", // India
      },
      companyName: "BuildCo",
      industry: "Construction",
      address: "456 Builders Lane, Mumbai",
      country: "India",
      freeTrial: "Expired",
      package: "Basic",
      packageValidity: "1 month",
      dateAvailed: "09/01/2024",
      dateExpired: "10/01/2024",
      isVerified: false,
      status: "expired",
    },
    {
      id: 7,
      appUserInfo: {
        representative: "Emily Chen",
        email: "emily@medicor.com",
        roleId: 2,
        phoneNumber: "+8562023456789", // Laos
      },
      companyName: "MediCor",
      industry: "Pharmaceuticals",
      address: "222 Health Blvd, Vientiane",
      country: "Laos",
      freeTrial: "Not Availed",
      package: "Standard",
      packageValidity: "3 months",
      dateAvailed: "08/15/2024",
      dateExpired: "11/15/2024",
      isVerified: true,
      status: "active",
    },
    {
      id: 8,
      appUserInfo: {
        representative: "Robert King",
        email: "robert@kingholdings.com",
        roleId: 2,
        phoneNumber: "+8201023456789", // South Korea
      },
      companyName: "King Holdings",
      industry: "Investment",
      address: "89 Finance Ave, Seoul",
      country: "South Korea",
      freeTrial: "Expired",
      package: "Premium",
      packageValidity: "12 months",
      dateAvailed: "01/01/2024",
      dateExpired: "01/01/2025",
      isVerified: false,
      status: "active",
    },
    {
      id: 9,
      appUserInfo: {
        representative: "Hannah Scott",
        email: "hannah@ecoenergy.com",
        roleId: 2,
        phoneNumber: "+8613912345678", // China
      },
      companyName: "EcoEnergy Solutions",
      industry: "Renewable Energy",
      address: "55 Solar Way, Beijing",
      country: "China",
      freeTrial: "Not Availed",
      package: "Standard",
      packageValidity: "3 months",
      dateAvailed: "09/01/2024",
      dateExpired: "12/01/2024",
      isVerified: false,
      status: "active",
    },
    {
      id: 10,
      appUserInfo: {
        representative: "Olivia Park",
        email: "olivia@smarttools.com",
        roleId: 2,
        phoneNumber: "+85251234567", // Hong Kong
      },
      companyName: "SmartTools",
      industry: "Software",
      address: "789 Digital St, Kowloon",
      country: "Hong Kong",
      freeTrial: "Active",
      package: "Not Availed",
      packageValidity: "Not Availed",
      dateAvailed: "10/05/2024",
      dateExpired: "11/04/2024",
      isVerified: false,
      status: "active",
    },
  ];

  // if(isLoading){
  //   return <div>Loading...</div>
  // }

  // if(error instanceof Error) return <div>{error.message}</div>

  const columns: ColumnDef<Client, unknown>[] = [
    {
      accessorKey: "selectAll",
      header: () => (
        <div className="flex justify-center items-center gap-2 px-1">
          <Checkbox
            id="selectAll"
            checked={isRowSelected}
            onCheckedChange={() => setIsRowSelected(!isRowSelected)}
          />
          <p className="">All</p>
        </div>
      ),
      cell: () => (
        <div className="flex justify-center">
          <Checkbox
            id="selectAll"
            checked={isRowSelected}
            onCheckedChange={() => setIsRowSelected(!isRowSelected)}
          />
        </div>
      ),
    },
    {
      accessorKey: "companyName",
      header: "Company Name",
    },
    {
      accessorKey: "industry",
      header: "Industry",
    },
    // {
    //   accessorKey: "address",
    //   header: "Company Address",
    //   cell: ({ row }) => (
    //     <div className="max-w-[125px]">{row.original.address}</div>
    //   ),
    // },
    {
      accessorKey: "country",
      header: "Country",
    },
    {
      accessorKey: "appUserInfo.representative",
      header: "Person In Charge",
    },
    {
      accessorKey: "appUserInfo.email",
      header: "Company Email Address",
    },

    // {
    //   accessorKey: "appUserInfo.phoneNumber",
    //   header: "Phone Number",
    // },
    // {
    //   accessorKey: "appUserInfo.email",
    //   header: ({column}) =>
    //      (
    //       <Button variant="ghost" onClick={column.getToggleSortingHandler()}>
    //           Email
    //           <ArrowUpDown className="ml-2 h-4 w-4"/>
    //       </Button>
    //     ),
    //   sortUndefined: 'last', //force undefined values to the end
    //   sortDescFirst: false,
    // },
    // {
    //   accessorKey: "freeTrial",
    //   header: "Free Trial",
    // },
    {
      accessorKey: "package",
      header: "Package",
      cell: ({ row }) => {
        const clientPlanType = row.original.package;

        return (
          <div
            className={`w-fit text-xs font-semibold rounded p-1 px-2
            ${
              clientPlanType === "Premium"
                ? "bg-yellow-100 text-yellow-800 border border-yellow-400"
                : clientPlanType === "Standard"
                ? "bg-blue-100 text-blue-800 border border-blue-400"
                : "bg-gray-100 text-gray-800 border border-gray-400"
            }`}
          >
            {clientPlanType}
          </div>
        );
      },
    },
    {
      accessorKey: "dateExpired",
      header: "Package Expiration",
      cell: ({ row }) => {
        return <p>{formatDate(row.original.dateExpired)}</p>;
      },
    },

    // {
    //   accessorKey: "dateAvailed",
    //   header: "Date Availed"
    // },

    // {
    //   accessorKey: "dateExpired",
    //   header: "Date Expired"
    // },

    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const clientStatus = row.original.status;

        return (
          <div
            className={`w-fit text-xs font-semibold rounded p-1 px-2
            ${
              clientStatus === "active"
                ? "bg-green-100 text-green-800 border border-green-400"
                : "bg-red-100 text-red-800 border border-red-400"
            }`}
          >
            {clientStatus}
          </div>
        );
      },
    },

    // {
    //   accessorKey: "isVerified",
    //   header: () =>
    //     (
    //       <DropdownMenu>
    //         <DropdownMenuTrigger asChild>
    //           <Button variant="ghost" className="w-fit">Status <Filter className="ml-2 h-4 w-4"/></Button>
    //         </DropdownMenuTrigger>
    //         <DropdownMenuContent className="w-56 bg-popover rounded shadow-sm shadow-muted">
    //           <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
    //           <DropdownMenuSeparator />
    //           <DropdownMenuRadioGroup value={isVerifiedFilter} onValueChange={setIsVerifiedFilter}>
    //             <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
    //             <DropdownMenuRadioItem value="true">Verified</DropdownMenuRadioItem>
    //             <DropdownMenuRadioItem value="false">Unverified</DropdownMenuRadioItem>
    //           </DropdownMenuRadioGroup>
    //         </DropdownMenuContent>
    //       </DropdownMenu>
    //     )
    //   ,
    //   cell: ({row}) => {
    //     const clientRow = row.original
    //     const isVerifiedFormatted = clientRow.isVerified ? "Verified" : "Unverified"

    //     return <div
    //     className={`w-fit text-xs font-semibold rounded p-1 px-2
    //       ${clientRow.isVerified
    //         ? "bg-green-100 text-green-700 border border-green-400"
    //         : "bg-red-100 text-red-700 border border-red-400"}`
    //     }
    //   >
    //     {isVerifiedFormatted}
    //   </div>
    //     // return <div className={`w-fit text-sm rounded p-1 ${clientRow.isVerified ? "bg-green-400" : "bg-red-300"}`}>{isVerifiedFormatted}</div>
    //   }
    // },
    {
      id: "actions",
      header: () => <div className="flex justify-center">Action</div>,
      cell: ({ row }) => {
        const clientRow = row.original;

        return (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setDialogOpen(true);
              setSelectedClient(clientRow);
            }}
          >
            {/* <MoreHorizontal size={16} className=""/> */}
            View
          </Button>
        );
      },
    },
  ];

  // interface DataTableProps<TData, TValue> {
  //   columns: ColumnDef<TData, TValue>[]
  //   data: TData[]
  // }

  // const [sorting, setSorting] = React.useState<SortingState>([]);
  // const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
  //   []
  // )

  // const [columnVisibility, setColumnVisibility] =
  //   React.useState<VisibilityState>({})

  // const table = useReactTable<Client>({
  //   data: clients || [],
  //   columns,
  //   getCoreRowModel: getCoreRowModel(),
  //   getPaginationRowModel: getPaginationRowModel(),
  //   onSortingChange: setSorting,
  //   getSortedRowModel: getSortedRowModel(),
  //   onColumnFiltersChange: setColumnFilters,
  //   onColumnVisibilityChange: setColumnVisibility,
  //   getFilteredRowModel: getFilteredRowModel(),
  //   state:{
  //     sorting,
  //     columnFilters,
  //     columnVisibility
  //   },
  // })

  if (clients?.length) {
    const totalPages = Math.ceil(clients.length / pagination.pageSize);
    return (
      <>
        <div className="flex justify-between items-start mb-4 p-1">
          <h2 className="text-xl font-semibold">Client Accounts</h2>

          {/* <Input
          placeholder="Filter emails..."
          value={(table.getColumn("appUserInfo.email")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("appUserInfo.email")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        /> */}

          <Input
            placeholder="Filter Companies..."
            value={""}
            onChange={(event) => event}
            className="max-w-sm"
          />
        </div>

        <div className="flex justify-between items-end mb-4">
          <p className="font-semibold text-muted-foreground">
            62,778 Registered Clients
          </p>
          <div className="flex items-center gap-3">
            <Button variant="outline">Generate Report</Button>

            <Button
              disabled={!isRowSelected}
              className={isRowSelected ? "" : "cursor-not-allowed"}
            >
              Download Profile
            </Button>
          </div>
        </div>

        <DataTable
          data={clients.filter((client) => {
            if (isVerifiedFilter === "true") {
              return client.isVerified;
            } else if (isVerifiedFilter === "false") {
              return !client.isVerified;
            } else {
              return client;
            }
          })}
          columns={columns}
          isLoading={false}
          tableHeight={"h-[calc(100vh-280px)]"}
          onSortingChange={() => fetchClients}
          sorting={sorting}
          pageCount={totalPages}
          onPaginationChange={setPagination}
        />

        <ClientDetailsDialog
          isOpen={isDialogOpen}
          onClose={setDialogOpen}
          client={selectedClient}
        />

        {/* <VerifyClientDialog
          isOpen={isAccountVerifyDialogOpen}
          onOpenChange={setIsAccountVerifyDialogOpen}
          client={selectedClient}
        /> */}
        {/* <div className="rounded-md border">      
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
         
    </div>
  
  {/* Pagination */}
        {/* <div className="flex items-center justify-between px-2 mt-3">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              <DoubleArrowLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to last page</span>
              <DoubleArrowRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div> */}
        {/* <div className="flex items-center justify-end space-x-2 py-4">
      <Button
        variant="outline"
        size="sm"
        onClick={() => table.previousPage()}
        disabled={!table.getCanPreviousPage()}
      >
        Previous
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => table.nextPage()}
        disabled={!table.getCanNextPage()}
      >
        Next
      </Button>
      </div> */}
      </>
    );
    //   <Table>
    //   <TableCaption>A list of your recent invoices.</TableCaption>
    //   <TableHeader>
    //     <TableRow>
    //       <TableHead className="w-[100px]">Invoice</TableHead>
    //       <TableHead>Status</TableHead>
    //       <TableHead>Method</TableHead>
    //       <TableHead className="text-right">Amount</TableHead>
    //     </TableRow>
    //   </TableHeader>
    //   <TableBody>
    //     <TableRow>
    //       <TableCell className="font-medium">INV001</TableCell>
    //       <TableCell>Paid</TableCell>
    //       <TableCell>Credit Card</TableCell>
    //       <TableCell className="text-right">$250.00</TableCell>
    //     </TableRow>
    //   </TableBody>
    // </Table>
    // )
  }
};

export default ClientAccounts;
