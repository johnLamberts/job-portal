import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RecruimentFirmsModel } from "@/models/adminModels/recruimentfirms";
import { getHiringCompanyById } from "@/services/admin/hiringcompanies/hirincompanies-service";
import { getRecruimentFirmById } from "@/services/admin/recuirmentfirms/recruimentfirms-service";
import { useQuery } from "@tanstack/react-query";


import {
  BadgeCheck,
  BadgeX,
  Briefcase,
  Flag,
  Mail,
  File,
  Ban,
  CircleCheck,
  LockOpen,
} from "lucide-react";

interface HiringCompanyDetailsProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  recruitmentFirmId: RecruimentFirmsModel | null;
}

interface ClientDocument {
  id: number;
  type: string;
  fileName: string;
  status: string | null;
  // status: "To Review" | "Accepted" | "Rejected" | null;
}
const clientDocuments: ClientDocument[] = [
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

const ClientDetailsDialog = ({
  isOpen,
  onClose,
  clientId,
}: HiringCompanyDetailsProps) => {
  const { data, error, isLoading, refetch} = useQuery({
    queryKey: ["RecruimentFirmProfile", clientId],
    queryFn: () => getRecruimentFirmById(clientId),
    staleTime: 5000,
    enabled: !!clientId
  })

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {clientId && (
        <DialogContent className="min-w-[1200px] p-6 space-y-4 min-h-[calc(100vh-150px)] rounded bg-card shadow-sm shadow-accent border border-accent">
          <Tabs defaultValue="client-info" className="w-full h-full">
            <TabsList className="mb-5 rounded">
              <TabsTrigger value="client-info">Client Information</TabsTrigger>
              <TabsTrigger value="documents">Submitted Documents</TabsTrigger>
            </TabsList>

            {/* Client Information Tab */}
            <TabsContent value="client-info" className="h-fit relative">
              <ScrollArea className="h-[calc(100vh-200px)]">

              <div className="grid grid-cols-2 gap-2 mb-6">
                {/* Company Information */}
                <section className="space-y-2 ">
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-5 h-5 text-muted-foreground" />
                    <DialogTitle className="text-lg font-medium">
                      Company Information
                    </DialogTitle>
                  </div>
                  <div className="pl-6">
                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Company Name:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.companyName}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Industry:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.industry}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Country:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.country}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">
                          Account Status:
                        </span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base flex items-center gap-2">
                        {data?.dateVerified ? "Verified" : "Unverified"}
                        {data?.dateVerified ? (
                          <BadgeCheck className={`w-5 h-5  text-green-500 `} />
                        ) : (
                          <BadgeX className={`w-5 h-5 text-red-500`} />
                        )}
                      </DialogDescription>
                    </div>
                  </div>
                </section>

                {/* Client's Contact Information */}

                <section className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <DialogTitle className="text-lg font-medium">
                      Contact Information
                    </DialogTitle>
                  </div>
                  <div className="pl-6 pr-3">
                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">
                          Representative:
                        </span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.personInCharge}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Email:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.companyEmail}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className="text-foreground">Phone Number:</span>
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        +63 9234112234
                      </DialogDescription>
                    </div>
                  </div>
                </section>
              </div>
           
              <Separator className="my-7" />

              <div className="grid grid-cols-2 gap-2 mb-6">
                {/* Package Details */}
                <section className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Flag className="w-5 h-5 text-muted-foreground" />
                    <DialogTitle className="text-lg font-medium">
                      Package Information
                    </DialogTitle>
                  </div>

                  <div className="pl-6">
                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">
                          Availed Package:
                        </span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.package}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">
                          Package Validity:
                        </span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.packageValidity}
                      </DialogDescription>
                    </div>

                    {data?.freeTrial === "Expired" ||
                    data?.freeTrial === "Not Availed" ? (
                      <>
                        <div className="grid grid-cols-2">
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            <span className="text-foreground">
                              {" "}
                              Start Date:
                            </span>{" "}
                          </DialogDescription>
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            {data?.dateAvailed}
                          </DialogDescription>
                        </div>

                        <div className="grid grid-cols-2">
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            <span className="text-foreground"> End Date:</span>{" "}
                          </DialogDescription>
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            {data?.dateExpired}
                          </DialogDescription>
                        </div>

                        <div className="grid grid-cols-2">
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            <span className="text-foreground">Status:</span>{" "}
                          </DialogDescription>
                          <DialogDescription className="font-medium text-muted-foreground text-base flex items-center gap-1">
                            <span
                              className={
                                data?.status === "active"
                                  ? "text-green-500 font-medium"
                                  : "text-red-500 font-medium"
                              }
                            >
                              {data?.status}
                            </span>
                            {data?.status === "active" ? (
                              <CircleCheck
                                className={`w-4 h-4  text-green-500 `}
                              />
                            ) : (
                              <Ban className={`w-4 h-4 text-red-500`} />
                            )}
                          </DialogDescription>
                        </div>
                      </>
                    ) : null}
                  </div>
                </section>

                <section className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <LockOpen className="w-5 h-5 text-muted-foreground" />
                    <DialogTitle className="text-lg font-medium">
                      Free Trial Information
                    </DialogTitle>
                  </div>

                  <div className="pl-6">
                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">
                          Free Trial Status:
                        </span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {data?.freeTrial}
                      </DialogDescription>
                    </div>
                  </div>

                  {data?.freeTrial === "Active" ? (
                    <>
                      <div className="pl-6">
                        <div className="grid grid-cols-2">
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            <span className="text-foreground">
                              {" "}
                              Start Date:
                            </span>{" "}
                          </DialogDescription>
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            {data?.dateAvailed}
                          </DialogDescription>
                        </div>
                      </div>

                      <div className="pl-6">
                        <div className="grid grid-cols-2">
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            <span className="text-foreground"> End Date:</span>{" "}
                          </DialogDescription>
                          <DialogDescription className="font-medium text-muted-foreground text-base">
                            {data?.dateExpired}
                          </DialogDescription>
                        </div>
                      </div>
                    </>
                  ) : null}
                </section>
              </div>


              <div className="flex justify-end">
                <Button>Download Profile</Button>
              </div>
              </ScrollArea>
            </TabsContent>

            {/* Documents Tab */}
            <TabsContent value="documents">
              <section className="space-y-2">
                <DialogTitle className="text-lg font-medium">
                  Submitted Documents
                </DialogTitle>
                <ul className="list-disc pl-6">
                  {/* Assuming client has an array of documents */}
                  {clientDocuments.map((clientDocument) => {
                    return (
                      <Card
                        key={clientDocument.id}
                        className={`hover:shadow-md text-foreground flex shadow-sm  border-border justify-between items-center p-5 mb-3 ${
                          clientDocument.status === "accept"
                            ? "border border-green-500 shadow-sm shadow-green-200"
                            : clientDocument.status === "reject"
                            ? "border-red-500 shadow-sm shadow-red-200"
                            : ""
                        } border`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="rounded p-3 border border-border">
                            <File size={20} />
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
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded "
                          >
                            Download
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            className=" rounded "
                          >
                            View
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </ul>
              </section>
              
            </TabsContent>
          </Tabs>
        </DialogContent>
       
      )}
    </Dialog>
  );
};

export default ClientDetailsDialog;
