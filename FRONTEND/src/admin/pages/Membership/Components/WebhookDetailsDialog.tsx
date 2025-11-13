import ReactJson from "react-json-view";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { IWebhookResponse } from "@/models/adminModels/Iwebooks";
import moment from "moment";

interface WebhookDetailsDialog {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  webhookid: number;
  webhooks: IWebhookResponse[];
}
const WebhookDetailsDialog = ({
  isOpen,
  onOpenChange,
  webhookid,
  webhooks,
}: WebhookDetailsDialog) => {
  let parsedJson: object | null = null;
  const webhook = webhooks.find((webhook) => webhook.id === webhookid);

  try {
    parsedJson = JSON.parse(webhook?.payload || "");
  } catch (error) {
    parsedJson = null;
  }
  //
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 min-w-[800px] rounded bg-background shadow-sm shadow-accent border border-accent">
        <Table>
          <TableBody>
            <TableRow>
              <TableCell className="w-[200px] font-medium">
                Webhook ID
              </TableCell>
              <TableCell>{webhook?.event_id}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="w-[200px] font-medium">
                Date and time
              </TableCell>
              <TableCell>
                {moment(webhook?.event_id).format("MMMM DD, YYYY, h:mm A")}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="w-[200px] font-medium">Status</TableCell>
              <TableCell>
                {webhook?.status === "PENDING" && (
                  <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800 border border-yellow-400">
                    PENDING
                  </div>
                )}
                {webhook?.status === "FAILED" && (
                  <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800 border border-red-400">
                    FAILED
                  </div>
                )}
                {webhook?.status === "SUCCESS" && (
                  <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-green-100 text-green-800 border border-green-400">
                    SUCCESS
                  </div>
                )}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="w-[200px] font-medium">
                Event type
              </TableCell>
              <TableCell>{webhook?.event_type}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="w-[200px] font-medium">
                Description
              </TableCell>
              <TableCell>{webhook?.summary}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="w-[200px] font-medium">
                Resource ID
              </TableCell>
              <TableCell>{webhook?.resource_id}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <div className="mt-4">
          <h2 className="text-sm font-bold tracking-wide text-white bg-[#272822] px-4 py-2 rounded-t-md w-fit">
            Message payload
          </h2>
          <Card className="bg-[#272822] font-mono rounded-none border-none shadow-none">
            <CardContent className="p-0">
              <ScrollArea className="h-[400px] px-4 py-2" viewportRef={null}>
                {parsedJson ? (
                  <ReactJson
                    src={parsedJson}
                    theme="monokai"
                    collapsed={false}
                    enableClipboard={false}
                    displayDataTypes={false}
                  />
                ) : (
                  <p className="text-red-500 text-sm px-4 py-2">
                    Invalid JSON payload.
                  </p>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WebhookDetailsDialog;
