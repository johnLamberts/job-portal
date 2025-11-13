import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getClientDetailsById } from "@/services/admin/AccountVerification/AccountVerification-service";
import { getHiringCompanyById } from "@/services/admin/hiringcompanies/hirincompanies-service";
import { adminApi } from "@/services/axiosInstance";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import DocumentViewerDialog from "@/admin/pages/AccountVerification/components/DocumentViewerDialog";

import { File, Package } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
//import { ColumnDef } from "@tanstack/react-table";
import { usePagination } from "@/admin/hooks/usePagination";
import { useSort } from "@/admin/hooks/useSort";
import { SortingState } from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface HiringCompanyDetailsProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  hiringCompanyId: string;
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

const HiringComapnyDetailsDialog = ({
  isOpen,
  onClose,
  hiringCompanyId,
}: HiringCompanyDetailsProps) => {
  console.log("hiringCompanyId", hiringCompanyId);
  const { page, pageSize, handlePageChange, handlePageSizeChange } =
    usePagination(1, 10);
  const { sortBy, setSortBy, sortOrder, setSortOrder } = useSort();
  const [sorting, setSorting] = useState<SortingState>([]);

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["HiringCompanyProfile", hiringCompanyId],
    queryFn: () => getHiringCompanyById(hiringCompanyId),
    // queryFn: () => getClientProfileById(hiringCompanyId),
    staleTime: 5000,
    enabled: !!hiringCompanyId,
  });
  const { data: clientinfo, isLoading: isClientDetailsByIdLoading } = useQuery({
    queryKey: ["uploadedDocuments", hiringCompanyId],
    queryFn: () => getClientDetailsById(hiringCompanyId),
    staleTime: 5000,
    enabled: true,
  });

  const [open, setOpen] = useState<boolean>(false);
  const [docuID, setdDocuID] = useState<number | 0>(0);
  const handleDownloadDocument = async (id: number) => {
    try {
      const response = await adminApi.get(
        `api/hiring-companies/download/${id}`,
        {
          responseType: "blob", // Important for handling binary data
        }
      );

      // Extract the filename from the Content-Disposition header
      const contentDisposition = response.headers["content-disposition"];

      // Extract filename from the "filename" or "filename*" header
      let fileName = "downloaded-file"; // Default filename

      if (contentDisposition) {
        const matches = contentDisposition.match(
          /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
        );
        if (matches != null && matches[1]) {
          fileName = matches[1].replace(/['"]/g, ""); // Clean quotes if present
        }
      }

      // Create a URL for the file and trigger the download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName; // Use the correct file name extracted
      document.body.appendChild(link);
      link.click();

      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Downloaded successfully!");
    } catch (error) {
      console.error("Error downloading file:", error);
      if (axios.isAxiosError(error)) {
        console.error("Axios error response:", error.response?.data);
        const errorMessage =
          error.response?.data?.Message || "Failed to download document";
        toast.error(errorMessage);
      } else {
        toast.error("Unexpected error.");
      }
    }
  };
  console.log("clientinfo", data);
  // const columns: ColumnDef<HiringCompaniesModel, any>[] = [
  //   {
  //     accessorKey: "availedPackages[0].FeatureType",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Feature Type</Label>
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey: "availedPackages[0].PackageTypes[0].PackageType",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Package Type</Label>
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey:
  //       "availedPackages[0].PackageTypes[0].ResponseCredits.TotalCredits",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Total Credits</Label>
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey:
  //       "availedPackages[0].PackageTypes[0].ResponseCredits.RemainingCredits",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Remaining Credits</Label>
  //       </div>
  //     ),
  //   },
  //   {
  //     accessorKey:
  //       "availedPackages[0].PackageTypes[0].ResponseCredits.DateAvailed",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Date Availed</Label>
  //       </div>
  //     ),
  //     cell: ({ row }) => {
  //       return format(
  //         new Date(
  //           row.getValue(
  //             "availedPackages[0].PackageTypes[0].ResponseCredits.DateAvailed"
  //           )
  //         ),
  //         "MM/dd/yyyy HH:mm:ss"
  //       );
  //     },
  //   },
  //   {
  //     accessorKey:
  //       "availedPackages[0].PackageTypes[0].ResponseCredits.ExpirationDate",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Expiration Date</Label>
  //       </div>
  //     ),
  //     cell: ({ row }) => {
  //       return format(
  //         new Date(
  //           row.getValue(
  //             "availedPackages[0].PackageTypes[0].ResponseCredits.ExpirationDate"
  //           )
  //         ),
  //         "MM/dd/yyyy HH:mm:ss"
  //       );
  //     },
  //   },
  //   {
  //     accessorKey: "availedPackages[0].PackageTypes[0].ResponseCredits.Status",
  //     header: () => (
  //       <div className="w-max w-[100px] hover:bg-slate-200 rounded-sm">
  //         <Label>Status</Label>
  //       </div>
  //     ),
  //     cell: ({ row }) => {
  //       const status = row.getValue(
  //         "availedPackages[0].PackageTypes[0].ResponseCredits.Status"
  //       );
  //       return status ? (
  //         <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800 border border-blue-400">
  //           Active
  //         </div>
  //       ) : (
  //         <div className="w-fit text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800 border border-red-400">
  //           Inactive
  //         </div>
  //       );
  //     },
  //   },
  // ];

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        {hiringCompanyId && (
          <DialogContent className="min-w-[1200px] p-6 sfpace-y-4 min-h-[calc(100vh-150px)] rounded bg-card shadow-sm shadow-accent border border-accent">
            <Tabs
              defaultValue="ad-credits-management"
              className="w-full h-full"
            >
              <TabsList className="mb-5 rounded">
                <TabsTrigger value="documents">Submitted Documents</TabsTrigger>
                <TabsTrigger value="ad-credits-management">
                  Ad Credits Management
                </TabsTrigger>
              </TabsList>

              {/* Client Information Tab */}
              <TabsContent
                value="ad-credits-management"
                className="h-fit relative"
              >
                <ScrollArea
                  className="h-[calc(100vh-200px)]"
                  viewportRef={null}
                >
                  <DialogTitle className="text-lg font-medium mb-4">
                    Ad Credits Management
                  </DialogTitle>
                  <>
                    {data?.availedPackages?.length ? (
                      data?.availedPackages?.map((group, groupIndex) => (
                        <div key={groupIndex} className="mb-6">
                          {/* Credit Type as Group Header */}
                          <div className="font-semibold text-lg bg-gray-200 px-3 py-2 rounded-t">
                            {group.creditType}
                          </div>

                          {/* Table for packages under this credit type */}
                          <Table className="table-auto border w-full">
                            <TableHeader>
                              <TableRow>
                                <TableHead>Package Type</TableHead>
                                <TableHead>Total Credits</TableHead>
                                <TableHead>Consumed Credits</TableHead>
                                <TableHead>Remaining Credits</TableHead>
                                <TableHead>Start Date</TableHead>
                                <TableHead>End Date</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {group.packages.map((pkg, index) => (
                                <TableRow key={index}>
                                  <TableCell className="border px-2 py-1">
                                    {pkg.packageType}
                                  </TableCell>
                                  <TableCell className="border px-2 py-1">
                                    {pkg.totalAdCredits}
                                  </TableCell>
                                  <TableCell className="border px-2 py-1">
                                    {pkg.consumedAdCredits}
                                  </TableCell>
                                  <TableCell className="border px-2 py-1">
                                    {pkg.remainingAdCredits}
                                  </TableCell>
                                  <TableCell className="border px-2 py-1">
                                    {pkg?.startDate
                                      ? format(
                                          new Date(pkg.startDate),
                                          "MM/dd/yyyy"
                                        )
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell className="border px-2 py-1">
                                    {pkg?.startDate
                                      ? format(
                                          new Date(pkg.endDate),
                                          "MM/dd/yyyy"
                                        )
                                      : "N/A"}
                                  </TableCell>
                                  <TableCell className="border px-2 py-1">
                                    {pkg.status === "ACTIVE" ? (
                                      <Badge className="bg-green-600 hover:bg-green-700 text-center">
                                        Active
                                      </Badge>
                                    ) : pkg.status === "EXPIRED" ? (
                                      <Badge className="bg-red-600 hover:bg-red-700 text-center">
                                        Expired
                                      </Badge>
                                    ) : pkg.status === "NOT YET ACTIVE" ? (
                                      <Badge className="bg-sky-600 hover:bg-sky-700 text-center">
                                        Not yet active
                                      </Badge>
                                    ) : (
                                      <Badge className="bg-yellow-600 hover:bg-yellow-700 text-center">
                                        For Activation
                                      </Badge>
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center py-40 text-muted-foreground">
                        <Package className="w-10 h-10 mb-3 text-gray-400" />
                        <h3 className="text-xl font-semibold">
                          No availed packages found
                        </h3>
                        {/* <p className="text-sm mt-1 max-w-xs">
                        The client has not uploaded any documents for your
                        verification yet.
                      </p> */}
                      </div>
                    )}
                  </>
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
                    {data?.clientUploads && data?.clientUploads.length > 0 ? (
                      data?.clientUploads.map((clientDocument) => (
                        <Card
                          key={clientDocument.id}
                          className={`hover:shadow-md text-foreground flex shadow-sm border-border justify-between items-center p-5 mb-3 ${
                            clientDocument?.status === "accept"
                              ? "border border-green-500 shadow-sm shadow-green-200"
                              : clientDocument?.status === "reject"
                              ? "border-red-500 shadow-sm shadow-red-200"
                              : ""
                          } border`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="rounded p-3 border border-border">
                              <File size={20} />
                            </div>
                            <div>
                              <DialogTitle className="text-base text-secondary-foreground">
                                {clientDocument.fileTypeID}
                              </DialogTitle>
                              <DialogDescription className="text-sm italic">
                                {clientDocument.fileName}
                              </DialogDescription>
                            </div>
                          </div>

                          <div className="flex gap-2 items-center">
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded"
                              onClick={() =>
                                handleDownloadDocument(clientDocument.id)
                              }
                            >
                              Download
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded"
                              onClick={(e) => {
                                e.preventDefault();
                                setOpen(true);
                                setdDocuID(clientDocument.id);
                              }}
                            >
                              View
                            </Button>
                          </div>
                        </Card>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center py-40 text-muted-foreground">
                        <File className="w-10 h-10 mb-3 text-gray-400" />
                        <h3 className="text-xl font-semibold">
                          No Uploaded Documents
                        </h3>
                        <p className="text-sm mt-1 max-w-xs">
                          The client has not uploaded any documents for your
                          verification yet.
                        </p>
                      </div>
                    )}
                  </ul>
                </section>
              </TabsContent>
            </Tabs>
          </DialogContent>
        )}
      </Dialog>

      {open && (
        <DocumentViewerDialog
          documentId={docuID}
          open={open}
          onClose={setOpen}
        />
      )}
    </>
  );
};

export default HiringComapnyDetailsDialog;
