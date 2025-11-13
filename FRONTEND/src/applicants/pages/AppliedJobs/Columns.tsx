
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ColumnDef } from "@tanstack/react-table"
import { Filter } from "lucide-react";

interface AppliedJobs{
    id: number;
    title: string;
    description: string;
    detailedDescription: string;
    date: string;
    location: string;
    salary: string;
    employmentType: string;
    companyName: string;
    status: string;
    companyLogo: string;
  }



const columns:ColumnDef<AppliedJobs>[] = [
    {
        accessorKey: "title",
        header: "Job Title",
    },
    {
        accessorKey: "employementType",
        header: "Employment Type",
    },
    {
        accessorKey: "companyName",
        header: "Company",
    },
    {
        accessorKey: "location",
        header: "Location",
    },
    {
        accessorKey: "status",
        header: () => 
            (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="w-fit">Status <Filter className="ml-2 h-4 w-4"/></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-popover rounded shadow-sm shadow-muted">
                  <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup value="" onValueChange={() => {}}>
                    <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="pending">Pending</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="underReview">Under Review</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="rejected">Rejected</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="interviewing">Interviewing</DropdownMenuRadioItem>
        
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu> 
            )
    },
    {
        id: "actions",
        cell: ({row}) =>{
            const appliedJobs = row.original;

            <div className="flex items-center justify-center">
                <Button variant="outline" onClick={() => {console.log(appliedJobs)}}>View</Button>
                <Button variant="outline">Update</Button>
            </div>
        }
    }
]


export default columns