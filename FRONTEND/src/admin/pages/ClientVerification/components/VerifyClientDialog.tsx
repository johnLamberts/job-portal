import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Client } from "@/models/ClientModel";
import { Separator } from "@/components/ui/separator";

import { BadgeCheck, BadgeX, File } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import SendNotificationModalDialog from "./SendNotificationModalDialog";
import UploadDocumentDialog from "./UploadDocumentDialog";

interface ClientDocument {
  id: number;
  type: string;
  fileName: string;
  status: string | null;
  // status: "To Review" | "Accepted" | "Rejected" | null;
}

const data: ClientDocument[] = [
  {
    id: 1,
    type: "BIR",
    fileName: "BIR-Copy.jpeg",
    status: null,
  },
  {
    id: 2,
    type: "Business Permit",
    fileName: "Sample-Business-Permit.pdf",
    status: null,
  },
  {
    id: 3,
    type: "DOLE/POEA",
    fileName: "Dole-Copy.png",
    status: null,
  },
  {
    id: 4,
    type: "SEC/DTI",
    fileName: "DTI-Copy.pdf",
    status: null,
  },
];

interface VerifyClientDialogProps {
  client: Client | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const VerifyClientDialog = ({
  client,
  isOpen,
  onOpenChange,
}: VerifyClientDialogProps) => {
  const [clientDocuments, setClientDocuments] =
    useState<ClientDocument[]>(data);
  const [isSendNotificationModalOpen, setIsSendNotificationModalOpen] =
    useState(false);
  const [isUploadDocumentModalOpen, setIsUploadDocumentModalOpen] =
    useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {client && (
        <DialogContent
          className={`min-w-[800px] p-4  ${
            clientDocuments.length == 4 ? "" : "flex flex-col"
          } rounded bg-background shadow-sm`}
        >
          <DialogTitle className="text-lg font-medium">
            Client Verification
          </DialogTitle>
          <div className="grid grid-cols-2 gap-4">
            {/* Company Information */}
            <section>
              <div className="pl-6">
                <div className="grid grid-cols-2">
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    <span className=" text-foreground">Company Name:</span>{" "}
                  </DialogDescription>
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    {client.companyName}
                  </DialogDescription>
                </div>

                <div className="grid grid-cols-2">
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    <span className=" text-foreground">Industry:</span>{" "}
                  </DialogDescription>
                  <DialogDescription className="font-medium text-muted-foreground text-sm flex items-center">
                    {client.industry}
                  </DialogDescription>
                </div>

                <div className="grid grid-cols-2">
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    <span className=" text-foreground">Status:</span>{" "}
                  </DialogDescription>
                  <DialogDescription className="font-medium text-muted-foreground text-sm flex items-center gap-2">
                    {client.isVerified ? "Verified" : "Unverified"}
                    {client.isVerified ? (
                      <BadgeCheck className={`w-5 h-5  text-green-500 `} />
                    ) : (
                      <BadgeX className={`w-5 h-5 text-red-500`} />
                    )}
                  </DialogDescription>
                </div>
              </div>
            </section>

            <section>
              {/* Client's Contact Information */}

              <div className="pl-6">
                <div className="grid grid-cols-2">
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    <span className=" text-foreground">Representative:</span>{" "}
                  </DialogDescription>
                  <DialogDescription className="font-medium text-muted-foreground text-sm flex items-center">
                    {client.appUserInfo.representative}
                  </DialogDescription>
                </div>

                <div className="grid grid-cols-2">
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    <span className=" text-foreground">Email:</span>{" "}
                  </DialogDescription>
                  <DialogDescription className="font-medium text-muted-foreground text-sm flex items-center">
                    {client.appUserInfo.email}
                  </DialogDescription>
                </div>

                <div className="grid grid-cols-2">
                  <DialogDescription className="font-medium text-muted-foreground text-sm">
                    <span className=" text-foreground">Phone Number:</span>{" "}
                  </DialogDescription>
                  <DialogDescription className="font-medium text-muted-foreground text-sm flex items-center">
                    +63 9234112234
                  </DialogDescription>
                </div>
              </div>
            </section>
          </div>

          <Separator />
          {/* Uploaded Document */}
          <div className="flex justify-between items-center">
            <DialogTitle className="text-base">
              List of Uploaded Documents
            </DialogTitle>
            <Button
              variant="outline"
              className=""
              onClick={() => {
                setIsUploadDocumentModalOpen(true);
              }}
            >
              Upload Documents
            </Button>
          </div>

          <ScrollArea
            className="max-h-[300px] w-full  rounded p-4"
            viewportRef={null}
          >
            <div className="space-y-3">
              {clientDocuments.map((clientDocument) => {
                return (
                  <Card
                    key={clientDocument.id}
                    className={`hover:shadow-md text-foreground flex shadow-sm  border-border justify-between items-center p-5 ${
                      clientDocument.status === "accept"
                        ? "border border-green-500 shadow-sm shadow-green-200"
                        : clientDocument.status === "reject"
                        ? "border-red-500 shadow-sm shadow-red-200"
                        : ""
                    } border`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="rounded p-3 border border-border">
                        <File size={20} className="" />
                      </div>

                      <div className="">
                        <DialogTitle className="text-base text-secondary-foreground">
                          {clientDocument.type}
                        </DialogTitle>
                        <DialogDescription className="text-sm italic hover:underline cursor-pointer">
                          {clientDocument.fileName}
                        </DialogDescription>
                      </div>
                    </div>

                    <div className="flex gap-2 items-center">
                      <Button variant="outline" size="sm" className="rounded ">
                        Download
                      </Button>

                      <Button variant="outline" size="sm" className=" rounded ">
                        View
                      </Button>

                      <Select
                        onValueChange={(value) => {
                          setClientDocuments((prevDocuments) =>
                            prevDocuments.map((prevDocument) =>
                              prevDocument.id === clientDocument.id
                                ? { ...prevDocument, status: value }
                                : prevDocument
                            )
                          );
                        }}
                      >
                        <SelectTrigger className="w-[175px] text-foreground">
                          <SelectValue placeholder="Set Approval Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="to-review">To Review</SelectItem>
                          <SelectItem value="accept">Accepted</SelectItem>
                          <SelectItem value="reject">Rejected</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Status Indicator */}
                      <div
                        className={`text-sm font-semibold h-2 w-2 rounded-full ${
                          clientDocument.status === "accept"
                            ? "bg-green-700"
                            : clientDocument.status === "reject"
                            ? " bg-red-700"
                            : " bg-yellow-700"
                        }`}
                      ></div>
                      {/* <Button className="bg-green-800 hover:bg-green-700 flex items-center">
                                    <ThumbsUp size={18} className="mr-1"/>
                                    Accept
                                </Button>

                                <Button variant="destructive" >
                                <ThumbsDown size={16} className="mr-1"/>
                                    Reject
                                </Button> */}
                    </div>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button
              variant="default"
              onClick={() => setIsSendNotificationModalOpen(true)}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
      <SendNotificationModalDialog
        clientDocuments={clientDocuments}
        clientEmail={client?.appUserInfo.email}
        isOpen={isSendNotificationModalOpen}
        onOpenChange={() => {
          onOpenChange;
          setIsSendNotificationModalOpen(false);
        }}
      />

      <UploadDocumentDialog
        isOpen={isUploadDocumentModalOpen}
        onOpenChange={setIsUploadDocumentModalOpen}
      />
    </Dialog>
  );
};

export default VerifyClientDialog;
