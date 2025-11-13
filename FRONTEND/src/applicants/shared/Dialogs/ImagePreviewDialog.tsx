import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  bannerPath: string | null;
  previewType: "Company Photo" | "Company Banner";
  bannerName?: string;
};

const ImagePreviewDialog = ({
  isOpen,
  onOpenChange,
  bannerPath,
  bannerName,
  previewType = "Company Photo",
}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {previewType === "Company Banner" ? (
        <DialogContent className="h-fit md:max-w-lg  max-w-xs  p-7 [&>button]:top-2 [&>button]:right-2">
          <div className="flex justify-center items-center p-3">
            <img
              src={bannerPath || ""}
              alt=""
              className="w-auto md:h-[600px] h-[400px] "
            />
          </div>
          <p className="text-center font-semibold text-xl">{bannerName}</p>
        </DialogContent>
      ) : (
        <DialogContent className="max-w-7xl p-7 max-h-fit w-auto [&>button]:top-2 [&>button]:right-2">
          <div className="flex justify-center items-center">
            <img
              src={bannerPath || ""}
              alt=""
              className="max-w-2xl max-h-[80vh]"
            />
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default ImagePreviewDialog;
