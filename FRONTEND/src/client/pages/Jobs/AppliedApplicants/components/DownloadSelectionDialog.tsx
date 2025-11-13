import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Computer, Download, PocketIcon } from "lucide-react";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onSelectDownloadOption: (selectedOption: "auto" | "raw" | "both") => void; // For passing the selected download option back to parent component
  selectedOption: "auto" | "raw" | "both" | undefined;
  isDownloading: boolean;
};

const DownloadSelectionDialog = ({
  isOpen,
  onOpenChange,
  onSelectDownloadOption,
  selectedOption,
  isDownloading,
}: Props) => {
  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-3">
              <PocketIcon />
              Download Resume
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-y-7 items-center justify-center">
            {/* <div className="flex flex-col items-center">
              <UserCheck className="text-primary w-10 h-10" />
              <h3 className="text-xl font-semibold">
                <span className="capitalize">{action}</span> as
              </h3>
            </div> */}

            <div className="grid md:grid-cols-3 gap-x-5">
              <Card
                // onClick={() => {
                //   if (!isDownloading && selectedOption == "auto") {
                //     onSelectDownloadOption("auto");
                //   }
                // }}
                onClick={() => {
                  if (!isDownloading) {
                    onSelectDownloadOption("auto");
                  }
                }}
                className="w-[150px] cursor-pointer hover:shadow-sm hover:border-primary hover:shadow-primary"
              >
                <CardContent className="h-full flex flex-col items-center justify-between gap-y-2 pt-6">
                  <div className="flex justify-center">
                    {isDownloading && selectedOption == "auto" ? (
                      <Spinner className="text-primary" show={isDownloading} />
                    ) : (
                      <Computer className="w-10 h-10" />
                    )}
                  </div>
                  <p className="text-center">Auto-Generated Resume Only</p>
                </CardContent>
              </Card>

              <Card
                // onClick={() => {
                //   if (!isDownloading && selectedOption == "raw") {
                //     onSelectDownloadOption("raw");
                //   }
                // }}
                onClick={() => {
                  if (!isDownloading) {
                    onSelectDownloadOption("raw");
                  }
                }}
                className="w-[150px] cursor-pointer hover:shadow-sm hover:border-primary hover:shadow-primary"
              >
                <CardContent className="h-full flex flex-col items-center justify-between gap-y-2 pt-6">
                  <div className="flex justify-center">
                    {isDownloading && selectedOption == "raw" ? (
                      <Spinner className="text-primary" show={isDownloading} />
                    ) : (
                      <Download className="w-10 h-10" />
                    )}
                  </div>
                  <p className="text-center ">Download Raw Resume Only</p>
                </CardContent>
              </Card>

              <Card
                onClick={() => {
                  if (!isDownloading) {
                    onSelectDownloadOption("both");
                  }
                }}
                className="w-[150px] cursor-pointer hover:shadow-sm hover:border-primary hover:shadow-primary"
              >
                <CardContent className="h-full flex flex-col items-center justify-between gap-y-2 pt-6">
                  <div className="flex justify-center">
                    {isDownloading && selectedOption == "both" ? (
                      <Spinner className="text-primary" show={isDownloading} />
                    ) : (
                      <Download className="w-10 h-10" />
                    )}
                  </div>
                  <p className="text-center ">Download Both</p>
                </CardContent>
              </Card>
            </div>

            <p className="italic">
              Please select from the resume download options
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DownloadSelectionDialog;
