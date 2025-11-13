import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Client } from "@/models/ClientModel";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Filter, MoreHorizontal } from "lucide-react";
import React, { useState } from "react";

import UpdateAuthorizationDialog from "./components/UpdateAuthorizationDialog";
import ClientDetailsDialog from "./components/ClientDetailsDialog";

const clients: Client[] = [
  {
    id: 1,
    appUserInfo: {
      representative: "Alice Brown",
      email: "alice@techinnovators.com",
      roleId: 2,
    },
    companyName: "Tech Innovators",
    industry: "Technology",
    address: "123 Innovation Drive, Silicon Valley",
    country: "USA",
    freeTrial: "Active",
    package: "Not Availed",
    packageValidity: "Not Availed",
    dateAvailed: "10/01/2024",
    dateExpired: "10/31/2024",
    isVerified: true,
    status: "active",
  },
  {
    id: 2,
    appUserInfo: {
      representative: "John Smith",
      email: "john@healthplus.com",
      roleId: 2,
    },
    companyName: "HealthPlus Corp.",
    industry: "Healthcare",
    address: "45 Wellness Ave, New York",
    country: "USA",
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
    },
    companyName: "Green Earth",
    industry: "Environmental",
    address: "88 Eco Road, Vancouver",
    country: "Canada",
    freeTrial: "Expired",
    package: "Premium",
    packageValidity: "6 months",
    dateAvailed: "06/01/2024",
    dateExpired: "12/01/2024",
    isVerified: true,
    status: "active",
  },
  {
    id: 4,
    appUserInfo: {
      representative: "Michael Ross",
      email: "michael@foodworld.com",
      roleId: 2,
    },
    companyName: "FoodWorld Ltd.",
    industry: "Food & Beverage",
    address: "77 Gourmet Street, Los Angeles",
    country: "USA",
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
    },
    companyName: "FinanceTrust",
    industry: "Financial Services",
    address: "200 Wealth Blvd, London",
    country: "UK",
    freeTrial: "Active",
    package: "Not Availed",
    packageValidity: "Not Availed",
    dateAvailed: "10/10/2024",
    dateExpired: "11/09/2024",
    isVerified: true,
    status: "active",
  },
  {
    id: 6,
    appUserInfo: {
      representative: "Ben Williams",
      email: "ben@buildco.com",
      roleId: 2,
    },
    companyName: "BuildCo",
    industry: "Construction",
    address: "456 Builders Lane, Chicago",
    country: "USA",
    freeTrial: "Expired",
    package: "Basic",
    packageValidity: "1 month",
    dateAvailed: "09/01/2024",
    dateExpired: "10/01/2024",
    isVerified: true,
    status: "expired",
  },
  {
    id: 7,
    appUserInfo: {
      representative: "Emily Chen",
      email: "emily@medicor.com",
      roleId: 2,
    },
    companyName: "MediCor",
    industry: "Pharmaceuticals",
    address: "222 Health Blvd, Boston",
    country: "USA",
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
    },
    companyName: "King Holdings",
    industry: "Investment",
    address: "89 Finance Ave, New York",
    country: "USA",
    freeTrial: "Expired",
    package: "Premium",
    packageValidity: "12 months",
    dateAvailed: "01/01/2024",
    dateExpired: "01/01/2025",
    isVerified: true,
    status: "active",
  },
  {
    id: 9,
    appUserInfo: {
      representative: "Hannah Scott",
      email: "hannah@ecoenergy.com",
      roleId: 2,
    },
    companyName: "EcoEnergy Solutions",
    industry: "Renewable Energy",
    address: "55 Solar Way, Austin",
    country: "USA",
    freeTrial: "Not Availed",
    package: "Standard",
    packageValidity: "3 months",
    dateAvailed: "09/01/2024",
    dateExpired: "12/01/2024",
    isVerified: true,
    status: "active",
  },
  {
    id: 10,
    appUserInfo: {
      representative: "Olivia Park",
      email: "olivia@smarttools.com",
      roleId: 2,
    },
    companyName: "SmartTools",
    industry: "Software",
    address: "789 Digital St, San Francisco",
    country: "USA",
    freeTrial: "Active",
    package: "Not Availed",
    packageValidity: "Not Availed",
    dateAvailed: "10/05/2024",
    dateExpired: "11/04/2024",
    isVerified: true,
    status: "active",
  },
];

type Props = {};

const CreditAuthorization = (props: Props) => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState({ id: "companyName", desc: true });

  const totalPages = Math.ceil(clients.length / 10);

  //Filters
  const [isVerifiedFilter, setIsVerifiedFilter] = useState<string | undefined>(
    undefined
  );

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isAuthorizationDialogOpen, setIsAuthorizationDialogOpen] =
    useState<boolean>(false);

  const columns: ColumnDef<Client, unknown>[] = [
    {
      accessorKey: "id",
      header: "Id",
    },

    {
      accessorKey: "companyName",
      header: "Company Name",
    },
    {
      accessorKey: "appUserInfo.email",
      header: ({ column }) => (
        <Button variant="ghost" onClick={column.getToggleSortingHandler()}>
          Email
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      sortUndefined: "last", //force undefined values to the end
      sortDescFirst: false,
    },
    {
      accessorKey: "country",
      header: "Country",
    },
    {
      accessorKey: "isVerified",
      header: () => (
        <div className="">Status</div>
        // <DropdownMenu>
        //   <DropdownMenuTrigger asChild>
        //     <Button variant="ghost" className="w-fit">
        //       Status <Filter className="ml-2 h-4 w-4" />
        //     </Button>
        //   </DropdownMenuTrigger>
        //   <DropdownMenuContent className="w-56 bg-popover rounded shadow-sm shadow-muted">
        //     <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
        //     <DropdownMenuSeparator />
        //     <DropdownMenuRadioGroup
        //       value={isVerifiedFilter}
        //       onValueChange={setIsVerifiedFilter}
        //     >
        //       <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
        //       <DropdownMenuRadioItem value="true">
        //         Verified
        //       </DropdownMenuRadioItem>
        //       <DropdownMenuRadioItem value="false">
        //         Unverified
        //       </DropdownMenuRadioItem>
        //     </DropdownMenuRadioGroup>
        //   </DropdownMenuContent>
        // </DropdownMenu>
      ),
      cell: ({ row }) => {
        const clientRow = row.original;
        const isVerifiedFormatted = clientRow.isVerified
          ? "Verified"
          : "Unverified";

        return (
          <div
            className={`flex justify-center w-fit text-xs font-semibold rounded p-1 px-2
              ${
                clientRow.isVerified
                  ? "bg-green-100 text-green-700 border border-green-400"
                  : "bg-red-100 text-red-700 border border-red-400"
              }`}
          >
            {isVerifiedFormatted}
          </div>
        );
        // return <div className={`w-fit text-sm rounded p-1 ${clientRow.isVerified ? "bg-green-400" : "bg-red-300"}`}>{isVerifiedFormatted}</div>
      },
    },
    {
      id: "actions",
      header: () => <div className="flex justify-center">Actions</div>,
      cell: ({ row }) => {
        const clientRow = row.original;

        return (
          <div className="flex justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsDialogOpen(true);
                setSelectedClient(clientRow);
              }}
            >
              View
            </Button>

            <Button
              size="sm"
              onClick={() => {
                setIsAuthorizationDialogOpen(true);
                setSelectedClient(clientRow);
              }}
            >
              Update Authorization
            </Button>
          </div>
          // <DropdownMenu>
          //   <DropdownMenuTrigger asChild>
          //     <div className="group h-8 w-8 p-0 rounded flex flex-col justify-center items-center ">
          //       <Button variant="ghost" size="icon">
          //         <MoreHorizontal
          //           size={16}
          //           className="group-hover:shadow-primary"
          //         />
          //       </Button>
          //     </div>
          //   </DropdownMenuTrigger>

          //   <DropdownMenuContent align="end" side="bottom">
          //     <DropdownMenuLabel>Actions</DropdownMenuLabel>
          //     <DropdownMenuSeparator></DropdownMenuSeparator>
          //     <DropdownMenuItem
          //       onClick={() => {
          //         setIsDialogOpen(true);
          //         setSelectedClient(clientRow);
          //       }}
          //     >
          //       View Client Details
          //     </DropdownMenuItem>
          //     <DropdownMenuItem
          //       onClick={() => {
          //         setIsAuthorizationDialogOpen(true);
          //         setSelectedClient(clientRow);
          //       }}
          //     >
          //       Update Credit Authorization
          //     </DropdownMenuItem>
          //   </DropdownMenuContent>
          // </DropdownMenu>
        );
      },
    },
  ];

  return (
    <>
      <div className="flex justify-between items-start mb-5 p-1">
        <h2 className="text-xl font-semibold">
          Authorization for Posting Credits
        </h2>

        {/* <Input
          placeholder="Filter emails..."
          value={(table.getColumn("appUserInfo.email")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("appUserInfo.email")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        /> */}

        <Input
          placeholder="Filter clients..."
          value={""}
          onChange={(event) => event}
          className="max-w-sm rounded text-primary"
        />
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
        tableHeight={null}
        onSortingChange={() => {}}
        sorting={sorting}
        pageCount={totalPages}
        onPaginationChange={setPagination}
      />

      <ClientDetailsDialog
        isOpen={isDialogOpen}
        onClose={setIsDialogOpen}
        client={selectedClient}
      />
      <UpdateAuthorizationDialog
        isOpen={isAuthorizationDialogOpen}
        onOpenChange={setIsAuthorizationDialogOpen}
        clientDetail={selectedClient}
      />
    </>
  );
};

export default CreditAuthorization;
