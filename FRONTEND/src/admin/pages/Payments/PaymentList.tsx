import DataTable from "@/admin/shared/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpDown,
  Banknote,
  FileText,
  Filter,
  Landmark,
  MoreHorizontal,
  PlusCircle,
} from "lucide-react";
import React, { useState } from "react";
import AddPaymentTransactionDialog from "./components/AddPaymentTransactionDialog";

interface MockPayments {
  id: string;
  clientId: string;
  email: string;
  method: string;

  date: string;
  planType: string;
  planTypeId: number;
}

const mockPayments: MockPayments[] = [
  {
    id: "1",
    clientId: "Client A",
    method: "bank_transfer",
    email: "client1@example.com",

    date: "2024-11-01",
    planType: "Monthly Subscription",
    planTypeId: 2,
  },
  {
    id: "2",
    clientId: "Client B",
    method: "invoice",
    email: "client2@example.com",

    date: "2024-10-30",
    planType: "Package",
    planTypeId: 1,
  },
  {
    id: "3",
    clientId: "Client C",
    method: "bank_transfer",
    email: "client3@example.com",

    date: "2024-11-02",
    planType: "Single Purchase",
    planTypeId: 3,
  },
  {
    id: "4",
    clientId: "Client D",
    method: "invoice",
    email: "client4@example.com",

    date: "2024-10-29",
    planType: "Package",
    planTypeId: 1,
  },
  // Add more records as needed
];

const columns: ColumnDef<MockPayments, unknown>[] = [
  {
    accessorKey: "clientId",
    header: "Client",
  },

  {
    accessorKey: "email",
    header: "Email",
  },

  {
    accessorKey: "method",
    header: "Method",
    cell: ({ row }) => {
      const paymentRow = row.original;

      if (paymentRow.method === "bank_transfer") {
        return (
          <div className="flex items-center gap-2 text-green-300">
            <Landmark />
            <p>{paymentRow.method}</p>
          </div>
        );
      } else {
        return (
          <div className="flex items-center gap-2 text-blue-300">
            <FileText />
            <p>{paymentRow.method}</p>
          </div>
        );
      }
    },
  },

  {
    accessorKey: "planType",
    header: "Plan",
    cell: ({ row }) => {
      const clientPlanTypeId = row.original.planTypeId;
      const clientPlanType = row.original.planType;

      return (
        <div
          className={`w-fit text-xs font-semibold rounded p-1 px-2
            ${
              clientPlanTypeId == 3
                ? "bg-yellow-100 text-yellow-800 border border-yellow-400"
                : clientPlanTypeId == 2
                ? "bg-blue-100 text-blue-800 border border-blue-400"
                : "bg-gray-100 text-gray-800 border border-gray-400"
            }`}
        >
          {clientPlanType}
        </div>
      );
    },
  },
  //   {
  //     accessorKey: "status",
  //     header: "Status",
  //     cell: ({ row }) => {
  //       const paymentRow = row.original;

  //       if (paymentRow.status === "pending") {
  //         return (
  //           <div
  //             className="w-fit text-xs font-semibold rounded p-1 px-2
  //             bg-yellow-100 text-yellow-700 border border-yellow-300"
  //           >
  //             {paymentRow.status}
  //           </div>
  //         );
  //       } else {
  //         return (
  //           <div
  //             className="w-fit text-xs font-semibold rounded p-1 px-2
  //               bg-green-100 text-green-700 border border-green-400"
  //           >
  //             {paymentRow.status}
  //           </div>
  //         );
  //       }
  //     },
  //   },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ getValue }) => <span>{getValue()}</span>,
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const payment = row.original;
      return (
        payment.status === "pending" && (
          <Button variant="default">View Payment</Button>
        )
      );
    },
  },
];

type Props = {};

const PaymentList = (props: Props) => {
  const [
    isAddPaymentTransactionDialogOpen,
    setIsAddPaymentTransactionDialogOpen,
  ] = useState(false);
  const payments = mockPayments; // Use static data here

  const totalPages = Math.ceil(payments.length / 10);

  return (
    <div>
      <div className="flex justify-between items-start mb-5 p-1">
        <h2 className="text-xl font-semibold">Payment Management</h2>
        <Input
          placeholder="Filter emails..."
          value={""}
          onChange={(event) => event}
          className="max-w-sm rounded text-primary"
        />
      </div>

      <div className="flex justify-end my-4">
        <Button
          variant="default"
          onClick={() => setIsAddPaymentTransactionDialogOpen(true)}
        >
          <PlusCircle size={20} className="mr-2" />
          Add Transaction
        </Button>
      </div>

      <DataTable
        data={mockPayments}
        columns={columns}
        isLoading={false}
        tableHeight={"h-[calc(100vh-280px)]"}
        onSortingChange={function (sorting: any): void {
          throw new Error("Function not implemented.");
        }}
        sorting={undefined}
        pageCount={totalPages}
        onPaginationChange={function (updater: any): void {
          throw new Error("Function not implemented.");
        }}
      />

      <AddPaymentTransactionDialog
        isOpen={isAddPaymentTransactionDialogOpen}
        onOpenChange={setIsAddPaymentTransactionDialogOpen}
      />
    </div>
  );
};

export default PaymentList;
