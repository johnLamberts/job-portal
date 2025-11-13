import { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/client/shared/DataTable";
import { useEffect, useState } from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  IScoutHistoryFiles,
  IScoutHistoryResponse,
} from "@/models/clientModels/ScoutApplicant/ScoutHistory/IScoutHistoryResponse";
import { IScoutHistoryQueryParams } from "@/models/clientModels/queryModel/IScoutHistoryQueryModel";
import { useQuery, QueryClient, useMutation } from "@tanstack/react-query";
import { _scoutApplicantService } from "@/services/client/ScoutApplicantService";
import ViewEmailScoutHistory from "./components/ViewEmailScoutHistory";
import { IScoutApplicant } from "@/models/clientModels/ScoutApplicant/IScoutApplicantResponse";
import ScoutedApplicantPreview from "../components/ScoutedApplicantPreview";
import SignalRService from "@/services/SignalRService";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { toast } from "sonner";
export interface History {
  id: number;
  applicantId: string;
  age: number;
  gender: string;
  Subject: string;
  Position: string;
  JobType: string;
  DateSent: Date;
  DateLastResponse: Date;
  ResponseStatus: number;
}

async function getData(): Promise<History[]> {
  return [
    {
      id: 1,
      applicantId: "06daaa41-9f35-4f87-9e2b-03fa50d283cf",
      age: 24,
      gender: "Male",
      Subject: "Scout Applicant",
      Position: "Software Engineer",
      JobType: "Software Engineer",
      DateSent: new Date("2024-10-01"),
      DateLastResponse: new Date("2024-10-01"),
      ResponseStatus: 0,
    },
    {
      id: 1,
      applicantId: "06daaa41-9f35-4f87-9e2b-03fa50d283cf",
      age: 24,
      gender: "Male",
      Subject: "Scout Applicant",
      Position: "Software Engineer",
      JobType: "Software Engineer",
      DateSent: new Date("2024-10-01"),
      DateLastResponse: new Date("2024-10-01"),
      ResponseStatus: 1,
    },
    {
      id: 1,
      applicantId: "06daaa41-9f35-4f87-9e2b-03fa50d283cf",
      age: 24,
      gender: "Male",
      Subject: "Scout Applicant",
      Position: "Software Engineer",
      JobType: "Software Engineer",
      DateSent: new Date("2024-10-01"),
      DateLastResponse: new Date("2024-10-01"),
      ResponseStatus: 2,
    },
    {
      id: 1,
      applicantId: "06daaa41-9f35-4f87-9e2b-03fa50d283cf",
      age: 24,
      gender: "Male",
      Subject: "Scout Applicant",
      Position: "Software Engineer",
      JobType: "Software Engineer",
      DateSent: new Date("2024-10-01"),
      DateLastResponse: new Date("2024-10-01"),
      ResponseStatus: 3,
    },
    {
      id: 1,
      applicantId: "06daaa41-9f35-4f87-9e2b-03fa50d283cf",
      age: 24,
      gender: "Male",
      Subject: "Scout Applicant",
      Position: "Software Engineer",
      JobType: "Software Engineer",
      DateSent: new Date("2024-10-01"),
      DateLastResponse: new Date("2024-10-01"),
      ResponseStatus: 4,
    },
  ];
}
const StatusBadge = ({ statusCode }: { statusCode: string }) => {
  // Function to get the badge color
  const getStatusColor = (code: string): string => {
    switch (code) {
      case "Email Sent":
        return "bg-yellow-500 text-white hover:bg-yellow-500"; // Pending (Gray)
      case "Seen":
        return "bg-yellow-500 text-white hover:bg-yellow-500"; // Default (Light Gray)
      case "Message Read":
        return "bg-blue-500 text-white hover:bg-blue-500"; // Message Read (Blue)
      case "Interested":
        return "bg-green-500 text-white hover:bg-green-500"; // Interested (Green)
      case "Not Interested":
        return "bg-red-500 text-white hover:bg-red-500"; // Not Interested (Red)
      case "Ask a Question":
        return "bg-purple-500 text-white hover:bg-purple-500"; // Ask a Question (Purple)
      default:
        return "bg-yellow-500 text-white hover:bg-yellow-500"; // Default (Light Gray)
    }
  };

  return <Badge className={getStatusColor(statusCode)}>{statusCode}</Badge>;
};

const ActionBadge = ({
  status,
  onChange,
}: {
  status: number;
  onChange?: (newStatus: number) => void;
}) => {
  const statusOptions = [
    { value: 0, label: "---" },
    { value: 1, label: "New" },
    { value: 2, label: "Contacted" },
    { value: 3, label: "For Review" },
    { value: 4, label: "Invited" },
    { value: 5, label: "Hired" },
    { value: 6, label: "Failed" },
    { value: 7, label: "Active File" },
    { value: 8, label: "Withdrew" },
  ];

  return (
    <select
      className="border rounded px-2 py-1"
      value={status} // Set default selected value
      onChange={(e) => onChange?.(Number(e.target.value))}
    >
      {statusOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

export default function HistoryScoutApplicant() {
  const [queryParams, setQueryParams] = useState<IScoutHistoryQueryParams>({
    scoutSubject: "",
    position: "",
    jobType: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "CreateDate",
    sortOrder: "desc",
  });
  const [data, setData] = useState<IPaginatedResponse<IScoutHistoryResponse>>();
  //const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOpenViewEmailDialog, setIsOpenViewEmailDialog] = useState(false);
  const [applicantId, setapplicantId] = useState("");
  const [isSubject, setSubject] = useState("");
  const [isMessage, setMesasge] = useState("");
  const [scheduledEmail, setScheduleEmail] = useState<Date>();
  const [attachments, setAttachments] = useState<IScoutHistoryFiles[]>([]);
  const [isScoutedApplicantPreviewOpen, setIsScoutedApplicantPreviewOpen] =
    useState(false);
  const [isInterestedApplicantPreviewOpen, setIsInterestedlicantPreviewOpen] =
    useState(false);
  const [historyId, setHistoryId] = useState<number>(0);
  const [signalRConn, setsignalRConn] = useState("");
  const [responseStatus, setResponseStatus] = useState<string>("");
  useEffect(() => {
    //
    SignalRService.startConnection("send-message", "client").then(() => {
      SignalRService.connectToUser("scoutHistoryConnection", signalRConn);
    });
    SignalRService.receiveScoutHistoryStatus((newArr) => {
      const _details = JSON.parse(newArr);
      const xfind = data?.items.find((x) => x.id == _details.id);
      if (xfind && data) {
        const updatedData = [...data?.items];
        updatedData[data?.items.indexOf(xfind)] = {
          ...updatedData[data?.items.indexOf(xfind)],
          responseStatus: _details.responseStatus,
        };
        setData({ ...data, items: updatedData });
      }
    });
  }, [signalRConn]);
  useEffect(() => {
    if (signalRConn == "") return;
    SignalRService.receiveScoutHistoryStatus((newArr) => {
      console.log(newArr);
    });
    return () => {
      SignalRService.stopConnection();
    };
  }, []);
  const {
    data: History,
    isLoading,
    refetch: refetchHistory,
  } = useQuery({
    queryFn: async () =>
      await _scoutApplicantService.getScoutApplicantHistory(queryParams),
    queryKey: ["data", queryParams],
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
  const scoutedApplicant = useQuery({
    queryFn: () =>
      _scoutApplicantService.getScoutedApplicantById({
        applicantId: applicantId,
        isSavedByApplicant: false,
        isScouted: true,
      }),
    queryKey: ["viewApplicant", applicantId],
    refetchOnWindowFocus: false,
    enabled: !!!applicantId,
  });

  useEffect(() => {
    if (isScoutedApplicantPreviewOpen && applicantId) {
      scoutedApplicant.refetch();
    }
  }, [isScoutedApplicantPreviewOpen, applicantId]);
  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };
  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageIndex });
  };
  const [scoutingApplicants, setScoutingApplicants] = useState<
    IScoutApplicant[]
  >([]);
  const queryClient = new QueryClient();

  const handleScout = async (applicantId: string) => {
    setapplicantId(applicantId);
    try {
      const data = await queryClient.fetchQuery({
        queryKey: ["scoutedApplicant", applicantId],
        queryFn: () =>
          _scoutApplicantService.getScoutedApplicantById({
            applicantId,
            isSavedByApplicant: false,
            isScouted: true,
          }),
      });

      if (
        data &&
        !scoutingApplicants.some((app) => app.appUserId === data.appUserId)
      ) {
        setScoutingApplicants((prev) => [...prev, data]);
      }
      setIsScoutedApplicantPreviewOpen(true);
    } catch (error) {
      console.error("Error fetching applicant:", error);
    }
  };

  const interestedScout = (applicantId: string) => {
    setapplicantId(applicantId);
    setIsInterestedlicantPreviewOpen(true);
  };

  const mutation = useMutation({
    mutationFn: ({
      applicantId,
      action,
    }: {
      applicantId: number;
      action: number;
    }) => {
      return _scoutApplicantService.updateAction(applicantId, action);
    },
    onSuccess: (response: boolean) => {
      if (response) {
        toast.success("Successfully save!");
        refetchHistory();
      }
    },
    onError: (error) => {
      console.error("Mutation failed:", error);
      toast.error("Failed to update action.");
    },
  });
  const selectedAction = ({
    applicantid,
    action,
  }: {
    applicantid: number;
    action: number;
  }) => {
    mutation.mutate({ applicantId: applicantid, action: action });
  };

  useEffect(() => {
    if (History) {
      setsignalRConn("scout-history");
      setData(History);
      setQueryParams((prev) => ({
        ...prev,
        pageNumber: History.pageNumber,
        pageSize: History.pageSize,
        sortOrder: queryParams.sortOrder,
      }));
    }
  }, [History]);

  const navigate = useNavigate();
  const ScoutApplicantHistoryColumns: ColumnDef<IScoutHistoryResponse>[] = [
    // {
    //   accessorKey: "select",
    //   header: ({ table }) => {
    //     return (
    //       <div className="text-center">
    //         <Checkbox />
    //       </div>
    //     );
    //   },
    //   cell: ({ row }) => {
    //     return (
    //       <div className="text-center">
    //         <Checkbox />
    //       </div>
    //     );
    //   },
    // },
    {
      accessorKey: "applicantId",
      header: () => {
        return <div className="text-start max-w-fit">Candidate ID</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left max-w-fit ">
            {row.original.tempApplicantId}
          </div>
        );
      },
    },

    {
      accessorKey: "applicantName",
      header: () => {
        return <div className="text-left">Applicant Name</div>;
      },
      cell: ({ row }) => {
        const responseStatus = row.original.responseStatus;

        const defaultName =
          responseStatus === "Interested" ? row.original.applicantName : "----";
        return (
          <div
            className="text-left hover:cursor-pointer hover:text-blue-500 underline"
            // onClick={() => {
            //   responseStatus !== "Interested"
            //     ? handleScout(row.original.applicantId)
            //     : interestedScout(row.original.applicantId);
            // }}
            onClick={() => {
              handleScout(row.original.applicantId);
            }}
          >
            {defaultName}
          </div>
        );
      },
    },
    {
      accessorKey: "emailType",
      header: () => {
        return <div className="text-left">Email Type</div>;
      },
      cell: ({ row }) => {
        return <div className="text-left">{row.original.emailType}</div>;
      },
    },
    {
      accessorKey: "scoutSubject",
      header: () => {
        return <div className="text-left">Email Subject</div>;
      },
      cell: ({ row }) => {
        return (
          <div
            className="text-left hover:cursor-pointer hover:text-blue-500 underline"
            onClick={() => {
              setIsOpenViewEmailDialog(true);
              setSubject(row.original.scoutSubject);
              setMesasge(row.original.scoutMessage);
              setAttachments(row.original.historyAttachments || []);
              setScheduleEmail(row.original.scheduledEmail ?? undefined);
              setapplicantId(row.original.applicantId);
              setHistoryId(row.original.id);
              setResponseStatus(row.original.responseStatus);
            }}
          >
            {row.original.scoutSubject}
          </div>
        );
      },
    },
    {
      accessorKey: "sentDate",
      header: () => (
        <Button
          variant={"ghost"}
          onClick={() => {
            const order = queryParams.sortOrder;

            setQueryParams((params) => ({
              ...params,
              sortOrder: order == "desc" ? "asc" : "desc",
            }));
          }}
        >
          Recent Email Sent Date <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => {
        return (
          <div className="text-left pl-4">
            {moment(row.original.sentDate).format("MMMM DD, YYYY")}
          </div>
        );
      },
    },
    {
      accessorKey: "scheduleDate",
      header: () => {
        return <div className="text-left">Scheduled Date</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left">
            {row.original.scheduledEmail
              ? moment(row.original.scheduledEmail).format(
                  "MMM DD, YYYY hh:mm A"
                )
              : "----"}
          </div>
        );
      },
    },
    {
      accessorKey: "responseStatus",
      header: () => {
        return <div className="text-left">Response Status</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left">
            <StatusBadge statusCode={row.original.responseStatus} />
          </div>
        );
      },
    },
    {
      accessorKey: "scoutAction",
      header: () => {
        return <div className="text-left">Action</div>;
      },
      cell: ({ row }) => {
        return (
          <div className="text-left">
            <ActionBadge
              status={row.original.scoutAction}
              onChange={(newStatus) =>
                selectedAction({
                  applicantid: row.original.id,
                  action: newStatus,
                })
              }
            />
          </div>
        );
      },
    },
  ];
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-2">
          <Button variant={"ghost"} onClick={() => navigate(-1)}>
            <ArrowLeft />
          </Button>
          <h3 className="text-xl font-semibold">Scout Applicant History</h3>
        </div>
      </div>

      <DataTable
        columns={ScoutApplicantHistoryColumns}
        data={data?.items || []}
        isLoading={isLoading}
        tableHeight={"h-[calc(100vh-250px)]"}
        onSortingChange={() => {}}
        sorting={[]}
        pageCount={Math.ceil((data?.items.length || 0) / queryParams.pageSize)}
        onPageSizeChange={handlePageSizeChange}
        onPageIndexChange={handlePageIndexChange}
        pagination={{
          pageSize: queryParams.pageSize,
          pageIndex: data?.pageNumber || 1,
          pageCount: data?.totalPages || 1,
          hasNextPage: data?.hasNextPage || false,
          hasPreviousPage: data?.hasPreviousPage || false,
        }}
      />

      <ViewEmailScoutHistory
        open={isOpenViewEmailDialog}
        onOpenChange={setIsOpenViewEmailDialog}
        subject={isSubject}
        message={isMessage}
        attachments={attachments}
        scheduledEmail={scheduledEmail}
        applicantId={applicantId}
        historyId={historyId}
        responseStatus={responseStatus}
      />

      {!scoutedApplicant.isLoading && isScoutedApplicantPreviewOpen && (
        <ScoutedApplicantPreview
          isOpen={isScoutedApplicantPreviewOpen}
          onOpenChange={setIsScoutedApplicantPreviewOpen}
          applicantId={applicantId ?? ""}
          applicant={scoutedApplicant.data!}
        />
      )}

      {/* <InterestedViewScoutHistory
        isOpen={isInterestedApplicantPreviewOpen}
        onOpenChange={setIsInterestedlicantPreviewOpen}
        applicantId={applicantId}
        onSendScoutEmailRequest={(selectedApplicantId) => {
          selectedApplicantId;
        }}
      /> */}
    </div>
  );
}
