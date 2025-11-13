import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";

interface BlogPreviewDialogProps {
  open: boolean;
  onClose: (open: boolean) => void;
  articleData: {
    title: string;
    header: string;
    body: string;
    footer: string;
    thumbnail?: File | null;
    authorPhoto?: File | null;
    authorName: string;
    authorDetails?: string;
    minutesRead: string;
  };
}

const BlogPreviewDialog = ({
  open,
  onClose,
  articleData,
}: BlogPreviewDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto dark:bg-[hsl(20_8%_12%)]">
        <div className="p-4 space-y-6">
          <p className="text-4xl font-bold text-primary">{articleData.title}</p>

          <div className="flex justify-between">
            <p className="text-lg font-semibold">
              Story by {articleData.authorName} • {articleData.minutesRead}
              -minute read
            </p>
          </div>

          {articleData.thumbnail && (
            <img
              src={
                articleData.thumbnail instanceof File
                  ? URL.createObjectURL(articleData.thumbnail)
                  : articleData.thumbnail
              }
              className="w-full aspect-video object-cover rounded-lg"
              alt="Preview Thumbnail"
            />
          )}

          <BasicTextEditor
            editorVal={articleData.header}
            readonly
            className="h-fit"
          />
          <BasicTextEditor
            editorVal={articleData.body}
            readonly
            className="h-fit"
          />
          <BasicTextEditor
            editorVal={articleData.footer}
            readonly
            className="h-fit"
          />

          <Card className="p-2">
            <CardContent className="flex gap-4 items-center h-40">
              {articleData.authorPhoto && (
                <img
                  src={
                    articleData.thumbnail instanceof File
                      ? URL.createObjectURL(articleData.authorPhoto)
                      : articleData.authorPhoto
                  }
                  className="w-40 mt-6 aspect-square object-fill rounded-full"
                  alt="Author"
                />
              )}
              <div className="flex flex-col justify-between">
                <p className="text-xl text-primary font-semibold">
                  {articleData.authorName} <i>Author</i>
                </p>
                <p className="line-clamp-3">{articleData.authorDetails}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BlogPreviewDialog;
