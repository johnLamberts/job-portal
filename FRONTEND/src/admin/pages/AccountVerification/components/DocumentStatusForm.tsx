import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Eye, FolderOpenDotIcon } from "lucide-react";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { IClientUpload } from "@/models/adminModels/IAccountVerification";
import { downloadDocument } from "@/services/admin/AccountVerification/AccountVerification-service";
import DocumentViewerDialog from "./DocumentViewerDialog";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

type DocumentFormData = {
  documentStatus: number;
  clientId: string;
};

type DocumentStatusFormProps = {
  upload: IClientUpload;
  onSubmitStatus: (id: number, data: DocumentFormData) => void;
  isPending?: boolean;
};

const DocumentStatusForm: React.FC<DocumentStatusFormProps> = ({
  upload,
  onSubmitStatus,
  isPending = false,
}) => {
  const [open, setOpen] = useState<boolean>(false);
  const [status, setStatus] = useState<string | null>(null);

  const getCardColor = () => {
    switch (status) {
      case "0":
        return "bg-yellow-50 border-yellow-500 text-black"; // To Review
      case "1":
        return "bg-red-50 border-red-500"; // Rejected
      case "2":
        return "bg-green-50 border-green-500"; // Accepted
      default:
        return "bg-white border-gray-300"; // Default
    }
  };

  const form = useForm<DocumentFormData>({
    defaultValues: {
      documentStatus: upload.documentStatus,
    },
  });
  useEffect(() => {
    setStatus(form.getValues("documentStatus")?.toString() || "");
  }, [form]);
  const handleFormSubmit = form.handleSubmit((data) => {
    onSubmitStatus(upload.id, data);
  });
  const handleDownload = async (e: any) => {
    e.preventDefault();
    updateMutation.mutate(upload.id);
    // await downloadDocument(upload.id);
  };

  const updateMutation = useMutation({
    mutationFn: downloadDocument,
    onMutate: () => {
      toast.loading("Downloading document...", {
        id: "download-document",
      });
    },
    onSuccess: (success: any) => {
      toast.dismiss("download-document");
      toast.success("Document successfully downloaded!");
    },
    onError: (error: any) => {
      toast.dismiss("download-document");
      toast.error(
        error?.response?.data?.message || "Failed to download document."
      );
    },
  });
  return (
    <>
      <Form {...form}>
        <form onSubmit={handleFormSubmit} className="space-y-2">
          <Card className={`border ${getCardColor()}`}>
            <CardContent>
              <div className="flex items-center justify-between space-x-4 pt-2">
                {/* Left: Icon and File Type */}
                <div className="flex items-center space-x-2">
                  <FolderOpenDotIcon className="h-5 w-5 text-primary" />
                  <Label className="text-md">{upload.fileType}</Label>
                </div>
                {/* Right: Download, View, Select and Submit all inline */}
                <div className="flex items-center space-x-2">
                  <Button variant="outline" onClick={handleDownload}>
                    <Download size={20} />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      setOpen(true);
                    }}
                  >
                    <Eye size={20} />
                  </Button>
                  <FormField
                    control={form.control}
                    name="documentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(Number(value));
                            setStatus(value);
                          }}
                          value={field.value?.toString() || ""}
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Set Approval Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">To Review</SelectItem>
                            <SelectItem value="1">Rejected</SelectItem>
                            <SelectItem value="2">Accepted</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button variant="default" type="submit" disabled={isPending}>
                    Submit
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>

      {open && (
        <DocumentViewerDialog
          documentId={upload.id}
          open={open}
          onClose={setOpen}
        />
      )}
      {}
    </>
  );
};

export default DocumentStatusForm;
