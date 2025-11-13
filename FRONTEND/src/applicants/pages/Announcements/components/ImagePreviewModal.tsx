import { Dialog, DialogContent } from "@/components/ui/dialog";

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  imageUrl: string;
};

const ImagePreviewModal = ({ isOpen, onOpenChange, imageUrl }: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[1100px]">
        <div className="p-3">
          <img src={imageUrl} className="h-[550px] w-full object-cover" />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImagePreviewModal;
