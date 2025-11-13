import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PaginationProps = {
  thumbnailImage: string | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};
export const PreviewThumbnail = ({
  thumbnailImage,
  isOpen,
  onOpenChange,
}: PaginationProps) => {
  return (
    <div>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="p-6 w-full max-w-3xl rounded bg-background shadow-sm border">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Thumbnail Preview
            </DialogTitle>

            <div className="flex justify-center border border-border">
              <img
                className="p-3 h-[500px] w-[425px]"
                src={thumbnailImage ?? undefined}
                loading="lazy"
              ></img>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PreviewThumbnail;
