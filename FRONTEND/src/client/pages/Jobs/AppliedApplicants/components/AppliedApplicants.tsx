import { useEffect, useState } from "react";
import DataTable from "../../shared/DataTable";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

import { formatDate } from "@/helpers/dateFormatter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowLeft, Filter } from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";

import { mockPostedJobs } from "./posted-jobs";
import { Checkbox } from "@/components/ui/checkbox";
import UpdateApplicantStatusDialog from "./components/UpdateApplicantStatusDialog";

interface AppliedApplicantsProps {}
export interface AppliedApplicants {
  id: string;
  dateApplied: string;
  name: string;
  language: string[];
  nationality: string;
  currentSalary: string;
  expectedSalary: string;
  currentEmployer: string;
  location: string; // country (more of asian countries)
  availabilityToStart: string; //Immediate, After two weeks, after 1 month, add better choices
  status: "For Review" | "Rejected" | "Accepted" | "Invited";
}

async function getData(): Promise<AppliedApplicants[]> {
  return [
    {
      id: "1",
      dateApplied: "2024-10-01",
      name: "Alice Chen",
      language: ["English", "Mandarin"],
      nationality: "Singaporean",
      currentSalary: "$50,000",
      expectedSalary: "$60,000",
      currentEmployer: "Tech Solutions Ltd.",
      location: "Singapore",
      availabilityToStart: "Immediate",
      status: "For Review",
    },
    {
      id: "2",
      dateApplied: "2024-09-25",
      name: "Ravi Sharma",
      language: ["English", "Hindi"],
      nationality: "Indian",
      currentSalary: "$40,000",
      expectedSalary: "$50,000",
      currentEmployer: "Innovatech Pvt Ltd.",
      location: "India",
      availabilityToStart: "After two weeks",
      status: "Invited",
    },
    {
      id: "3",
      dateApplied: "2024-10-10",
      name: "Aiko Tanaka",
      language: ["Japanese", "English"],
      nationality: "Japanese",
      currentSalary: "$55,000",
      expectedSalary: "$65,000",
      currentEmployer: "NextGen Technologies",
      location: "Japan",
      availabilityToStart: "After 1 month",
      status: "Accepted",
    },
    {
      id: "4",
      dateApplied: "2024-10-15",
      name: "David Wu",
      language: ["English", "Cantonese"],
      nationality: "Hong Konger",
      currentSalary: "$48,000",
      expectedSalary: "$58,000",
      currentEmployer: "Digital Horizons",
      location: "Hong Kong",
      availabilityToStart: "After two weeks",
      status: "For Review",
    },
    {
      id: "5",
      dateApplied: "2024-10-05",
      name: "Nurul Hasanah",
      language: ["English", "Malay"],
      nationality: "Malaysian",
      currentSalary: "$45,000",
      expectedSalary: "$55,000",
      currentEmployer: "Blue Ocean Corp.",
      location: "Malaysia",
      availabilityToStart: "Immediate",
      status: "Rejected",
    },
    {
      id: "6",
      dateApplied: "2024-10-02",
      name: "Kim Min-seo",
      language: ["Korean", "English"],
      nationality: "South Korean",
      currentSalary: "$52,000",
      expectedSalary: "$62,000",
      currentEmployer: "GreenTech Solutions",
      location: "South Korea",
      availabilityToStart: "After 1 month",
      status: "Invited",
    },
    {
      id: "7",
      dateApplied: "2024-09-29",
      name: "Li Wei",
      language: ["Mandarin", "English"],
      nationality: "Chinese",
      currentSalary: "$53,000",
      expectedSalary: "$63,000",
      currentEmployer: "Future Vision Ltd.",
      location: "China",
      availabilityToStart: "After two weeks",
      status: "For Review",
    },
    {
      id: "8",
      dateApplied: "2024-10-12",
      name: "Ananda Wijaya",
      language: ["Indonesian", "English"],
      nationality: "Indonesian",
      currentSalary: "$47,000",
      expectedSalary: "$57,000",
      currentEmployer: "Digital Ventures",
      location: "Indonesia",
      availabilityToStart: "Immediate",
      status: "Rejected",
    },
    {
      id: "9",
      dateApplied: "2024-10-08",
      name: "Pham Ngoc",
      language: ["Vietnamese", "English"],
      nationality: "Vietnamese",
      currentSalary: "$44,000",
      expectedSalary: "$54,000",
      currentEmployer: "Asia TechHub",
      location: "Vietnam",
      availabilityToStart: "After 1 month",
      status: "Accepted",
    },
    {
      id: "10",
      dateApplied: "2024-10-06",
      name: "Somchai Prasert",
      language: ["Thai", "English"],
      nationality: "Thai",
      currentSalary: "$46,000",
      expectedSalary: "$56,000",
      currentEmployer: "Innovate Solutions",
      location: "Thailand",
      availabilityToStart: "After two weeks",
      status: "Invited",
    },
  ];
}

const AppliedApplicants = ({}: AppliedApplicantsProps) => {
  const { id } = useParams();

  const [appliedApplicantsData, setAppliedApplicantsData] = useState<
    AppliedApplicants[]
  >([]);

  const [isApplicantDetailsDialogOpen, setIsApplicantDetailsDialogOpen] =
    useState(false);

  const [isUpdateStatusDialogOpen, setIsUpdateStatusDialogOpen] =
    useState(false);

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function fetchData() {
      try {
        const appliedApplicants = await getData();
        setAppliedApplicantsData(appliedApplicants);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const navigate = useNavigate();
  const [selectedApplicants, setSelectedApplicants] = useState<string[]>([]);

  const columns: ColumnDef<AppliedApplicants>[] = [
    // {
    //   accessorKey: "id",
    //   header: "ID",
    //   cell: (info) => info.getValue(),
    // },
    {
      accessorKey: "select",
      header: ({ header }) => {
        const allSelected =
          selectedApplicants.length === appliedApplicantsData.length;

        return (
          <div className="mr-3">
            <Checkbox
              checked={allSelected}
              id="selectAll"
              onCheckedChange={(isChecked) => {
                if (isChecked) {
                  const allRowsId: string[] = [];
                  appliedApplicantsData.forEach((appliedApplicant) => {
                    allRowsId.push(appliedApplicant.id);
                  });
                  setSelectedApplicants(allRowsId);
                } else {
                  setSelectedApplicants([]);
                }
              }}
            />
          </div>
        );
      },
      cell: ({ cell }) => {
        const rowId = cell.row.original.id;
        return (
          <div>
            <Checkbox
              checked={selectedApplicants.includes(rowId)}
              onCheckedChange={(isChecked) => {
                setSelectedApplicants((prev) => {
                  if (isChecked) {
                    return [...prev, rowId];
                  } else {
                    return prev.filter((id) => id !== rowId);
                  }
                });
              }}
            />
          </div>
        );
      },
    },
    {
      accessorKey: "dateApplied",
      header: "Date Applied",
      cell: (info) => formatDate(info.row.original.dateApplied),
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2 w-full">
          <span>{row.original.name}</span>
        </div>
      ),
    },

    {
      accessorKey: "language",
      header: "Languages",
      cell: ({ row }) => (
        <div className="flex flex-col items-start">
          {row.original.language.map((lang) => (
            <p>{lang}</p>
            // <Badge key={lang} className="mr-1">
            //   {lang}
            // </Badge>
          ))}
        </div>
      ),
    },
    {
      accessorKey: "nationality",
      header: "Nationality",
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "currentSalary",
      header: "Current Salary",
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "expectedSalary",
      header: "Expected Salary",
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "currentEmployer",
      header: "Current Employer",
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "location",
      header: "Location",
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "availabilityToStart",
      header: "Availability to Start",
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "status",
      header: () => {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-fit">
                Status <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-popover rounded shadow-sm shadow-muted">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value="" onValueChange={() => {}}>
                <DropdownMenuRadioItem value="">All</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="For Review">
                  For Review
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Invited">
                  Invited
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Invited">
                  Hired
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Accepted">
                  Failed
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Rejected">
                  Active File
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Rejected">
                  Withdrew
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      cell: ({ row }) => {
        const status = row.original.status;
        if (status === "For Review") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800">
              {status}
            </div>
          );
        } else if (status === "Accepted") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-green-100 text-green-800">
              {status}
            </div>
          );
        } else if (status === "Invited") {
          return (
            <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800">
              {status}
            </div>
          );
        }
        return (
          <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800">
            {status}
          </div>
        );
      },
    },
    {
      accessorKey: "actions",
      header: () => <div className="text-center mx-6">Actions</div>,
      cell: ({ cell }) => (
        <div className="flex  items-center justify-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsApplicantDetailsDialogOpen(true);
            }}
          >
            View
          </Button>
          <Button size="sm" onClick={() => setIsUpdateStatusDialogOpen(true)}>
            Update
          </Button>
        </div>
      ),
    },
  ];

  const getJobTitle = () => {
    let selectedJob = mockPostedJobs.find((job) => job.id === id);
    return selectedJob?.jobTitle;
  };

  return (
    <div className="p-3 w-full  rounded bg-background ">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-3">
          <Button onClick={() => navigate("/posted-jobs")}>
            <ArrowLeft />
          </Button>
          <h3 className="text-xl font-semibold">
            Applicants for {getJobTitle()}
          </h3>
        </div>

        <Button disabled={selectedApplicants.length === 0}>
          Download Resume
        </Button>
      </div>

      <DataTable
        data={appliedApplicantsData}
        columns={columns}
        tableHeight={null}
        isHorizontalScrollEnabled={true}
        // maxWidth={"800px"}
        maxWidth={null}
      />
      <ApplicantDetailModal
        isOpen={isApplicantDetailsDialogOpen}
        onOpenChange={setIsApplicantDetailsDialogOpen}
      />

      <UpdateApplicantStatusDialog
        isOpen={isUpdateStatusDialogOpen}
        onOpenChange={setIsUpdateStatusDialogOpen}
      />
    </div>
  );
};
export default AppliedApplicants;
