import { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { AdminData, UserMaster } from "@/models/adminModels/usermaster";

const columns: ColumnDef<UserMaster, unknown>[] = [
    {
        accessorKey: "employeeId",
        header: "Employee ID",
        // cell: ({ row }) => <span>{row.original.emp}</span>,
    },
    {
        accessorKey: "username",
        header: "Username"
    }, 
    {
        accessorKey: "role",
        header: "Role"
    },
    {
        accessorKey: "status",
        header: "Status"
    },
    {
      id: "actions",
      header: () => (
        <div className="flex justify-center">
          <div>Action</div>
        </div>
      ),
      cell: ({ row }) => {
        const accountRow = row.original;

        return (
          <div className="flex justify-center items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                console.log("Clicked");
              }}
            >
              View
            </Button>

            <Button
              size="sm"
              onClick={() => {
                console.log("Clicked");
              }}
            >
              Update Access
            </Button>
          </div>
          //   <DropdownMenu>
          //     <DropdownMenuTrigger asChild>
          //       <Button variant="ghost" className="h-8 w-8 p-0">
          //         <span className="sr-only">Open Menu</span>
          //         <MoreHorizontal className="h-4 w-4" />
          //       </Button>
          //     </DropdownMenuTrigger>

          //     <DropdownMenuContent align="end" side="bottom">
          //       <DropdownMenuLabel>Actions</DropdownMenuLabel>
          //       <DropdownMenuSeparator></DropdownMenuSeparator>
          //       <DropdownMenuItem
          //         onClick={() => {
          //           console.log("Clicked");
          //           setSelectedAccount(accountRow);
          //           setIsAccountDetailsDialogOpen(true);
          //         }}
          //       >
          //         View Account Details
          //       </DropdownMenuItem>

          //       <DropdownMenuItem
          //         onClick={() => {
          //           console.log("Clicked");
          //           setSelectedAccount(accountRow);
          //           setIsUpdateAccessDialogOpen(true);
          //         }}
          //       >
          //         Update Access Rights
          //       </DropdownMenuItem>
          //     </DropdownMenuContent>
          //   </DropdownMenu>
        );
      },
    },
];
export default columns;