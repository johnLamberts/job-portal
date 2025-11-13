import { useEffect, useState } from "react";
import { adminApi } from "@/services/axiosInstance";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

type DocumentViewerProps = {
  documentId: number;
  open: boolean;
  onClose: (open: boolean) => void;
};

const DocumentViewer = ({ documentId, open, onClose }: DocumentViewerProps) => {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<"pdf" | "image" | null>(null);
  const [fileName, setFileName] = useState<string>("downloaded-file");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        setError(null);
        const response = await adminApi.get(
          `api/account-verifications/downloads/${documentId}`,
          { responseType: "blob" }
        );

        // Extract filename from Content-Disposition header
        const contentDisposition =
          response.headers["content-disposition"] || "";
        let extractedFileName = "downloaded-file";

        const match = contentDisposition.match(
          /filename\*?=(?:UTF-8''|")?([^";]+)/
        );
        if (match && match[1]) {
          extractedFileName = decodeURIComponent(match[1]);
        }

        // Determine file extension manually
        const fileExtension = extractedFileName.split(".").pop()?.toLowerCase();
        let contentType = "application/octet-stream"; // Default fallback

        if (fileExtension) {
          const mimeTypes: { [key: string]: string } = {
            pdf: "application/pdf",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            gif: "image/gif",
          };
          contentType = mimeTypes[fileExtension] || contentType;
        }

        // Create blob URL
        const blobUrl = URL.createObjectURL(
          new Blob([response.data], { type: contentType })
        );
        setFileUrl(blobUrl);
        setFileName(extractedFileName);
        setFileType(fileExtension === "pdf" ? "pdf" : "image"); // Set viewer type
        // toast.success("Document downloaded successfully");
      } catch (err) {
        toast.error("Failed to view document");
        setError("Failed to load document");
      }
    };

    fetchDocument();

    // Cleanup blob URL when component unmounts or fileUrl changes
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [documentId]);

  // Function to trigger file download if needed
  const downloadFile = (e: any) => {
    e.preventDefault();
    if (!fileUrl) return;
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    console.log(downloadFile);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Document Preview</DialogTitle>
        </DialogHeader>

        {error ? (
          <p className="text-red-500">{error}</p>
        ) : fileUrl ? (
          fileType === "pdf" ? (
            <iframe
              src={fileUrl}
              className="w-full h-[90vh]"
              title="PDF Preview"
            />
          ) : (
            <img
              src={fileUrl}
              alt="Image Preview"
              className="max-w-full max-h-[500px]"
            />
          )
        ) : (
          <p>Loading document...</p>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DocumentViewer;
