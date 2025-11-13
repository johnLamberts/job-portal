import DataTable from "@/client/shared/DataTable";
import { Button } from "@/components/ui/button";
import {
  IWebhookQueryParams,
  IWebhookResponse,
} from "@/models/adminModels/Iwebooks";
import { _adminMembershipPlan } from "@/services/admin/MembershipPlan/MembershipPlanService";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { CircleCheck } from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";
import WebhookDetailsDialog from "./Components/WebhookDetailsDialog";

type props = {};

const Webhooks = (props: props) => {
  const [queryParams, setQueryParams] = useState<IWebhookQueryParams>({
    event_type: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "updated_at",
    sortOrder: "desc",
  });
  const [webhookId, setWebhookId] = useState<number>(0);
  const [isOpenViewWebhookDialog, setIsOpenViewWebhookDialog] = useState(false);
  const [data, setData] = useState<IWebhookResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const { refetch: refetchWebhooks } = useQuery({
    queryFn: async () => {
      setIsLoading(true);
      const response = await _adminMembershipPlan.getWebhooks(queryParams);
      setData(response.items);
      setIsLoading(false);
      return response;
    },
    queryKey: ["data", queryParams],
    refetchOnWindowFocus: false,
    enabled: false,
  });

  useEffect(() => {
    refetchWebhooks();
  }, [queryParams]);

  const handlePageIndexChange = (updatedPageIndex: number) => {
    setQueryParams({ ...queryParams, pageNumber: updatedPageIndex });
  };

  const handlePageSizeChange = (updatedPageSize: number) => {
    setQueryParams({ ...queryParams, pageSize: updatedPageSize });
  };

  const handleWebhookId = (id: number) => {
    setWebhookId(id);
  };
  const webhookColumns: ColumnDef<IWebhookResponse>[] = [
    {
      accessorKey: "updated_at",
      header: () => {
        return <div className="text-start max-w-fit">Date and time</div>;
      },
      cell: ({ row }) => (
        <div className="text-left max-w-fit">
          {moment(row.original.updated_at).format("MMMM DD, YYYY, h:mm A")}
        </div>
      ),
    },
    {
      accessorKey: "event_type",
      header: () => {
        return <div className="text-start max-w-fit">Event Type</div>;
      },
      cell: ({ row }) => (
        <div className="text-left max-w-fit">
          {row.original.event_type
            .toLowerCase()
            .split(".")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ")}
        </div>
      ),
    },
    {
      accessorKey: "event_id",
      header: () => {
        return <div className="text-start max-w-fit">Event ID</div>;
      },
      cell: ({ row }) => (
        <div className="text-left max-w-fit">
          <Button
            onClick={() => {
              handleWebhookId(row.original.id);
              setIsOpenViewWebhookDialog(true);
            }}
            variant={"link"}
            className="text-blue-600"
          >
            <strong>{row.original.event_id}</strong>
          </Button>
        </div>
      ),
    },
    {
      accessorKey: "summary",
      header: () => {
        return <div className="text-start max-w-fit">Summary</div>;
      },
      cell: ({ row }) => (
        <div className="text-left max-w-fit">{row.original.summary}</div>
      ),
    },
    {
      accessorKey: "resource_id",
      header: () => {
        return <div className="text-start max-w-fit">Resource ID</div>;
      },
      cell: ({ row }) => (
        <div className="text-left max-w-fit">{row.original.resource_id}</div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <div className="text-start max-w-fit">Status</div>,
      cell: ({ row }) => {
        const status = row.original.status?.toLowerCase();
        const isSuccess = status === "success";

        return (
          <div className="text-left max-w-fit flex items-center gap-2">
            {isSuccess ? (
              <CircleCheck className="text-green-500" />
            ) : (
              <CircleCheck className="text-red-500 rotate-45" />
            )}
            <span className={isSuccess ? "text-green-600" : "text-red-600"}>
              {status === "success" ? "SUCCESS" : "FAILED"}
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-2">
          <h3 className="text-xl font-semibold">Webhook Events</h3>
        </div>
      </div>

      {isLoading && <div>Loading Webhooks</div>}

      {!isLoading && (
        <DataTable
          columns={webhookColumns}
          data={data}
          tableHeight={"h-[calc(100vh-250px)]"}
          isLoading={isLoading}
          onSortingChange={function (sorting: any): void {
            throw new Error("Function not implemented.");
          }}
          sorting={undefined}
          pageCount={Math.ceil(data.length / queryParams.pageSize)}
          onPageSizeChange={handlePageSizeChange}
          onPageIndexChange={handlePageIndexChange}
          pagination={{
            pageSize: queryParams.pageSize,
            pageIndex: queryParams.pageNumber ?? 1,
            pageCount: Math.ceil(data.length / queryParams.pageSize),
            hasNextPage:
              (queryParams.pageNumber ?? 1) <
              Math.ceil(data.length / queryParams.pageSize),
            hasPreviousPage: (queryParams.pageNumber ?? 1) > 1,
          }}
        />
      )}

      <WebhookDetailsDialog
        isOpen={isOpenViewWebhookDialog}
        onOpenChange={setIsOpenViewWebhookDialog}
        webhookid={webhookId}
        webhooks={data}
      />
    </div>
  );
};

export default Webhooks;
