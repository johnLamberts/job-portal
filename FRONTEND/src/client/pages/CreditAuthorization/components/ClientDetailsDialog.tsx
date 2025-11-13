import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Client } from "@/models/ClientModel";

import { url } from "inspector";
import {
  BadgeCheck,
  BadgeX,
  Briefcase,
  CreditCard,
  Flag,
  Globe,
  Mail,
  User,
  File,
  Dot,
  Ban,
  CircleCheck,
  LockOpen,
} from "lucide-react";
import { useEffect, useState } from "react";

interface ClientDetailsDialogProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  client: Client | null;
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

const ApplicantDetailsDialog = ({
  isOpen,
  onClose,
  client,
}: ClientDetailsDialogProps) => {
  const [activeTab, setActiveTab] = useState("client-info");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);

  //Lazy Loading for Fetching Documents when switched to Document's tab
  // useEffect(()=> {
  //     if(activeTab === 'documents' && client){
  //         if(documents.length === 0){
  //             setIsLoadingDocuments(true);

  //             //Simulated  the api call / Do the API Call here
  //             setTimeout(() => {
  //                 const fetchedDocuments = [
  //                     {id: 1, name: 'BP-Copy.pdf', url:"./uploads/BP-Copy.pdf"},
  //                     {id: 2, name: 'DOLE-Copy.pdf', url:"./uploads/DOLE-Copy.pdf"},
  //                 ];

  //                 setDocuments(fetchedDocuments);
  //                 setIsLoadingDocuments(false);
  //             }, 1000)

  //         }
  //     }
  // }, [activeTab, client, documents])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      {client && (
        <DialogContent className="min-w-32 max-w-3xl p-6 space-y-4 min-h-[calc(100vh-50px)] rounded bg-card shadow-sm shadow-accent border border-accent">
          <Tabs defaultValue="client-info" className="w-full h-full">
            <TabsList className="mb-5 rounded">
              <TabsTrigger value="client-info">Client Information</TabsTrigger>
              <TabsTrigger value="documents">Submitted Documents</TabsTrigger>
            </TabsList>

            {/* Client Information Tab */}
            <TabsContent value="client-info" className="h-fit relative">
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
                        {client.companyName}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Industry:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {client.industry}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Country:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {client.country}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">
                          Account Status:
                        </span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base flex items-center gap-2">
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
              </div>

              {/* Client's Contact Information */}
              <div className="grid grid-cols-2 gap-2 mb-6">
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
                        {client.appUserInfo.representative}
                      </DialogDescription>
                    </div>

                    <div className="grid grid-cols-2">
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        <span className=" text-foreground">Email:</span>{" "}
                      </DialogDescription>
                      <DialogDescription className="font-medium text-muted-foreground text-base">
                        {client.appUserInfo.email}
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

              {/* Future-Proof Section */}
              {/* <section className="space-y-2">
             <div className="flex items-center space-x-2">
               <Flag className="w-5 h-5 text-muted-foreground" />
               <DialogTitle className="text-lg font-medium">Additional Info</DialogTitle>
             </div>
             <div className="pl-6">
               <DialogDescription className=" text-foreground text-base">[Add future details here]</DialogDescription>
             </div>
           </section> */}

              <div className="flex justify-end">
                <Button>Download Profile</Button>
              </div>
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
                        {/* <Button className="bg-green-800 hover:bg-green-700 flex items-center">
                                    <ThumbsUp size={18} className="mr-1"/>
                                    Accept
                                </Button>

                                <Button variant="destructive" >
                                <ThumbsDown size={16} className="mr-1"/>
                                    Reject
                                </Button> */}
                      </Card>
                    );
                  })}
                </ul>
              </section>
            </TabsContent>
          </Tabs>
        </DialogContent>
        // <DialogContent className="sm:max-w-lg p-6 space-y-4">
        //   {/* Dialog Title */}
        //   <DialogTitle className="text-xl font-medium text-gray-800">Client Details</DialogTitle>

        // {/* Company Information */}
        //   <section className="space-y-2">
        //     <div className="flex items-center space-x-2">
        //       <Briefcase className="w-5 h-5 text-muted-foreground" />
        //       <DialogTitle className="text-md font-medium">Company Information</DialogTitle>
        //     </div>
        //     <div className="pl-6">
        //       <p className=""><strong>Company Name:</strong> {client.companyName}</DialogDescription>>
        //       <p className="text-sm"><strong>Country:</strong> {client.country}</p>
        //       <p className="text-sm flex items-center space-x-1">
        //         <BadgeCheck className={`w-5 h-5 ${client.isVerified ? 'text-green-500' : 'text-red-500'}`} />
        //         <span><strong>Status:</strong> {client.isVerified ? 'Verified' : 'Not Verified'}</span>
        //       </p>
        //     </div>
        //   </section>

        //   {/* Client's Contact Information */}
        //   <section className="space-y-2">
        //     <div className="flex items-center space-x-2">
        //       <Mail className="w-5 h-5 text-gray-500" />
        //       <h3 className="text-md font-medium">Contact Information</h3>
        //     </div>
        //     <div className="pl-6">
        //       <p className="text-sm"><strong>Email:</strong> {client.appUserInfo.email}</p>
        //       <p className="text-sm"><strong>Phone Number:</strong> +63 9234112234</p>
        //     </div>
        //   </section>

        // <div className="grid grid-cols-2">
        //     {/* Package Details */}
        //   <section className="space-y-2">
        //     <div className="flex items-center space-x-2">
        //       <Flag className="w-5 h-5 text-gray-500" />
        //       <h3 className="text-md font-medium">Package Information</h3>
        //     </div>
        //     <div className="pl-6">
        //       <p className="text-sm"><strong>Package Name:</strong> {client.package.name}</p>
        //     </div>
        //   </section>

        //   {/* Payment Type */}
        //   <section className="space-y-2">
        //     <div className="flex items-center space-x-2">
        //       <CreditCard className="w-5 h-5 text-gray-500" />
        //       <h3 className="text-md font-medium">Payment Type</h3>
        //     </div>
        //     <div className="pl-6">
        //       <p className="text-sm"><strong>Payment Type:</strong> {client.paymentType.name}</p>
        //     </div>
        //   </section>
        // </div>

        //   {/* Future-Proof Section */}
        //   <section className="space-y-2">
        //     <div className="flex items-center space-x-2">
        //       <Flag className="w-5 h-5 text-gray-500" />
        //       <h3 className="text-md font-medium">Additional Info</h3>
        //     </div>
        //     <div className="pl-6">
        //       <p className="text-sm">[Add future details here]</p>
        //     </div>
        //   </section>

        // </DialogContent>
      )}
    </Dialog>
  );
};

export default ApplicantDetailsDialog;
