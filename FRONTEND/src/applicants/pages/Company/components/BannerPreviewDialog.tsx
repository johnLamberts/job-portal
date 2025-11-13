import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  bannerPath: string;
};

const BannerPreviewDialog = ({ isOpen, onOpenChange, bannerPath }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="h-[calc(100vh-20px)]  p-2">
        <ScrollArea className="h-[calc(100vh-40px)]" viewportRef={null}>
          <div
            className="h-[calc(100vh-30px)] rounded bg-contain bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${bannerPath})`,
            }}
          ></div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default BannerPreviewDialog;
