import BlogArticle from "@/applicants/pages/Blog/BlogArticle";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PreviewArticle {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  articleId: number | null;
}

const PreviewArticleDialog = ({
  isOpen,
  onClose,
  articleId,
}: PreviewArticle) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[100vh] items-center rounded-md overflow-y-auto">
        <ScrollArea className="h-full w-full" viewportRef={null}>
          <BlogArticle previewArticleId={articleId ?? undefined} />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewArticleDialog;
