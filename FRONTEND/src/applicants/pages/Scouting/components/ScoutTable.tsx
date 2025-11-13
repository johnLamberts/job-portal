import { DataTable } from "@/client/pages/components/data-table";
import ScoutAdvancedSearchDialog from "@/client/pages/ScoutApplicant/components/ScoutAdvancedSearchDialog";
import ScoutedApplicantPreview from "@/client/pages/ScoutApplicant/components/ScoutedApplicantPreview";
import SendEmail from "@/client/pages/ScoutApplicant/components/SendEmail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { IScoutApplicant } from "@/models/clientModels/ScoutApplicant/IScoutApplicantResponse";
import { QueryParams } from "@/models/clientModels/ScoutApplicant/QueryParams";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import { QueryClient, useMutation } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Filter } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type Props = {};

const ScoutTable = (props: Props) => {
  const [isAdvanceSearchOpen, setIsAdvanceSearchOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [applicantId, setApplicantId] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("CreateDate");
  const [trigger, setTrigger] = useState<boolean>(false);
  const [isOnLoad, setOnLoad] = useState<boolean>(false);
  const [isSendEmailDialogOpen, setIsSendEmailDialogOpen] = useState(false);
  const [isScoutedApplicantPreviewOpen, setIsScoutedApplicantPreviewOpen] =
    useState(false);
  const [scoutingApplicants, setScoutingApplicants] = useState<
    IScoutApplicant[]
  >([]);
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);

  const handleSelectAll = (
    isChecked: boolean,
    rows: { original: { appUserId: string } }[]
  ) => {
    if (isChecked) {
      const allappUserId = rows.map((row) => row.original.appUserId);
      setSelectedEmails(allappUserId); // Select all emails
    } else {
      setSelectedEmails([]); // Deselect all
    }
  };

  interface HandleSelectRowProps {
    isChecked: boolean;
    appUserId: string;
  }

  const handleSelectRow = ({ isChecked, appUserId }: HandleSelectRowProps) => {
    setSelectedEmails((prev) =>
      isChecked ? [...prev, appUserId] : prev.filter((e) => e !== appUserId)
    );
  };

  // Define columns for scouting applicants table
  const scoutingApplicantColumns: ColumnDef<IScoutApplicant>[] = [
    {
      accessorKey: "select",
      header: ({ table }) => {
        // Calculate 'isAllSelected' inside the function where 'table' is accessible
        const isAllSelected =
          table.getRowModel().rows.length > 0 &&
          table
            .getRowModel()
            .rows.every((row) =>
              selectedEmails.includes(row.original.appUserId)
            );

        return (
          <div className="mr-3">
            <Checkbox
              id="selectAll"
              checked={isAllSelected} // Use calculated 'isAllSelected'
              onCheckedChange={(isChecked) =>
                handleSelectAll(!!isChecked, table.getRowModel().rows)
              }
            />
          </div>
        );
      },
      cell: ({ row }) => (
        <div>
          <Checkbox
            checked={selectedEmails.includes(row.original.appUserId)}
            onCheckedChange={(isChecked) =>
              handleSelectRow({
                isChecked: !!isChecked,
                appUserId: row.original.appUserId,
              })
            }
          />
        </div>
      ),
    },
    {
      accessorKey: "candidateDetails",
      header: () => <div className="w-[150px]">Candidate Details</div>,
      cell: ({ row }) => {
        const candidate = row.original;
        return (
          <div className="flex flex-col gap-1 text-secondary-foreground">
            <p>
              <span className="text-muted-foreground font-bold">
                Nationality:
              </span>{" "}
              {candidate.nationality}
            </p>
            <p>
              <span className="text-muted-foreground font-bold">Gender:</span>{" "}
              {candidate.gender}
            </p>
            <p>
              <span className="text-muted-foreground font-bold">Country:</span>{" "}
              {candidate.country}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "country",
      header: () => <div className="text-center">Country</div>,
      cell: ({ row }) => <p>{row.original.country}</p>,
    },
    {
      accessorKey: "languages",
      header: () => <div className="text-center">Languages</div>,
      cell: ({ row }) => {
        const languages = row.original.applicantLanguages || [];
        return (
          <div className="text-center">
            {languages.map((lang) => lang.languageName).join(", ")}
          </div>
        );
      },
    },
    {
      accessorKey: "workExperience",
      header: () => <div className="text-center">Work Experience</div>,
      cell: ({ row }) => {
        const experiences = row.original.applicantExperiences || [];
        return (
          <div className="text-center">
            {experiences.map((exp) => exp.position).join(", ")}
          </div>
        );
      },
    },
    {
      accessorKey: "skills",
      header: () => <div className="text-center">Skills</div>,
      cell: ({ row }) => {
        const skills = row.original.applicantSkills || [];
        return (
          <div className="flex justify-center flex-wrap gap-1 text-secondary-foreground">
            {skills.map((skill, index) => (
              <Badge variant="outline" key={index} className="text-xs">
                {skill.subSkillName}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      accessorKey: "lastActive",
      header: "Last Active",
      cell: ({ row }) => (
        <span className="text-center font-semibold text-muted-foreground">
          {/* {row.original.lastActive} */}
        </span>
      ),
    },
    {
      accessorKey: "actions",
      header: () => <div className="text-center mx-6">Actions</div>,
      cell: ({ row }) => (
        <div className="flex flex-col items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              handleApplicantId(row.original.appUserId); // Replace "some-id" with the actual ID
              setIsScoutedApplicantPreviewOpen(true);
            }}
          >
            View
          </Button>
          {/* <Button size="sm" onClick={() => setIsSendEmailDialogOpen(true)}>
            Scout
          </Button> */}
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (isAdvanceSearchOpen) {
      setScoutingApplicants([]); // Clear the table when dialog opens
    }
  }, [isAdvanceSearchOpen]);

  const queryClient = new QueryClient();

  const filterMutation = useMutation({
    mutationFn: _scoutApplicantService.getApplicants,
    onSuccess: (data) => {
      console.log("Filtered Data:", data);
      setScoutingApplicants(Array.isArray(data) ? data : [data]); // Update the state with search results
    },
    onError: (error) => {
      console.error("Error fetching data:", error.message);
      setScoutingApplicants([]); // Clear results if an error occurs
    },
  });
  const handleApplicantId = (id: string) => {
    setApplicantId(id);
  };

  const handleApplyFilters = (filters: any) => {
    const obj: QueryParams = {
      page: pageIndex,
      pageSize: pageSize,
      sortBy: sortBy,
      sortOrder: sortOrder,
      searchTerm: searchTerm,
      advanceSearch: filters, // Pass filters from dialog
    };
    filterMutation.mutate(obj);
  };

  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 h-[calc(100vh-50px)] bg-background">
      <div className="h-[calc(100vh-100px)] ">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-2xl font-bold mb-4">Scout Applicants</h2>
          <div className="flex items-center gap-2">
            {/* <Button
              disabled={selectedEmails.length > 0 ? false : true}
              onClick={() => setIsSendEmailDialogOpen(true)}
            >
              Scout
            </Button> */}

            <Button
              variant="outline"
              className=""
              onClick={() => setIsAdvanceSearchOpen(true)}
            >
              Advance Search <Filter />
            </Button>
            <Input
              placeholder="Type keywords..."
              onChange={() => {}}
              className="flex w-50"
            />
            {/* <Button>Search</Button> */}
          </div>
        </div>
        {scoutingApplicants.length > 0 ? (
          <DataTable
            columns={scoutingApplicantColumns}
            data={scoutingApplicants}
            tableHeight={null}
            isHorizontalScrollEnabled={null}
            maxWidth={null}
          />
        ) : (
          <DataTable
            columns={scoutingApplicantColumns}
            data={[]}
            tableHeight={null}
            isHorizontalScrollEnabled={null}
            maxWidth={null}
          />
        )}
      </div>
      <ScoutAdvancedSearchDialog
        isOpen={isAdvanceSearchOpen}
        onOpenChange={setIsAdvanceSearchOpen}
        onApplyFilters={handleApplyFilters} // Pass filter function as a prop
      />

      <SendEmail
        isOpen={isSendEmailDialogOpen}
        onOpenChange={setIsSendEmailDialogOpen}
        ApplicantId={selectedEmails.join(",")}
      />
      <ScoutedApplicantPreview
        isOpen={isScoutedApplicantPreviewOpen}
        onOpenChange={setIsScoutedApplicantPreviewOpen}
        applicantId={applicantId}
        applicants={scoutingApplicants}
      />
    </div>
  );
};

export default ScoutTable;
