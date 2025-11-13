import DataTable from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Plus } from "lucide-react";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PromoCreationForm from "./components/PromoCreationForm";

type Props = {};

const mockPromos = [
  {
    id: "1",
    code: "SAVE20",
    description: "Get 20% off on your first job posting!",
    discountType: "percentage",
    amount: 20,
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    status: "active",
  },
  {
    id: "2",
    code: "FLAT50",
    description: "Flat $50 off for bulk job postings.",
    discountType: "fixed",
    amount: 50,
    startDate: "2024-02-01",
    endDate: "2024-06-30",
    status: "active",
  },
  {
    id: "3",
    code: "FREEMONTH",
    description: "Free month for the first subscription.",
    discountType: "fixed",
    amount: 100,
    startDate: "2024-03-01",
    endDate: "2024-09-30",
    status: "inactive",
  },
  // Add more sample promos as needed
];

const Promos = (props: Props) => {
  const [isPromoCreationDialogOpen, setIsPromoCreationDialogOpen] =
    useState(false);

  const promoColumns: ColumnDef<(typeof mockPromos)[0]>[] = [
    {
      accessorKey: "code",
      header: "Promo Code",
    },
    {
      accessorKey: "description",
      header: "Description",
    },
    {
      accessorKey: "discountType",
      header: "Discount Type",
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ getValue }) => {
        const promoType = getValue();
        return promoType === "percentage" ? `${getValue()}%` : `$${getValue()}`;
      },
    },
    {
      accessorKey: "startDate",
      header: "Start Date",
    },
    {
      accessorKey: "endDate",
      header: "End Date",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const promoRow = row.original;

        return (
          <div
            className={`w-fit text-xs font-semibold rounded p-1 px-2
          ${
            promoRow.status === "active"
              ? "bg-green-100 text-green-700 border border-green-400"
              : "bg-red-100 text-red-700 border border-red-400"
          }`}
          >
            {promoRow.status}
          </div>
        );
        // return <div className={`w-fit text-sm rounded p-1 ${clientRow.isVerified ? "bg-green-400" : "bg-red-300"}`}>{isVerifiedFormatted}</div>
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const promoRow = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="group h-8 w-8 p-0 rounded flex flex-col justify-center items-center ">
                <MoreHorizontal
                  size={16}
                  className="group-hover:shadow-sm group-hover:text-primary group-hover:shadow-primary"
                />
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" side="bottom">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator></DropdownMenuSeparator>
              <DropdownMenuItem onClick={() => {}}>
                View Promo Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {}}>
                {promoRow.status === "inactive"
                  ? "Activate Promo"
                  : "Deactivate Promo"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
  return (
    <div>
      <div className="flex justify-between items-center my-4">
        <h2 className="text-xl font-semibold mb-6">Promo Management</h2>
        <Button
          variant="default"
          onClick={() => {
            setIsPromoCreationDialogOpen(true);
          }}
        >
          <Plus size={20} className="mr-2" />
          Add New Promo
        </Button>
      </div>

      <DataTable
        data={mockPromos}
        columns={promoColumns}
        isLoading={false}
        onSortingChange={function (sorting: any): void {
          throw new Error("Function not implemented.");
        }}
        sorting={undefined}
        pageCount={0}
        onPaginationChange={function (updater: any): void {
          throw new Error("Function not implemented.");
        }}
        tableHeight={null}
      />

      <PromoCreationForm
        isOpen={isPromoCreationDialogOpen}
        onOpenChange={setIsPromoCreationDialogOpen}
      />
    </div>
  );
};

export default Promos;
