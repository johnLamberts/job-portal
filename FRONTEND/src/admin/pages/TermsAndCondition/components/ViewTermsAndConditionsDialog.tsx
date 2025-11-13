import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getTermsAndConditionsViewById } from "@/services/admin/termsandconditions/termsandcondition-service";
import { useQuery } from "@tanstack/react-query";
import DOMPurify from "dompurify";

type ViewTermsAndConditionsDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  id: number;
};

const ViewTermsAndConditionsDialog = ({
  isOpen,
  onOpenChange,
  id,
}: ViewTermsAndConditionsDialogProps) => {
  const { data } = useQuery({
    queryKey: ["TermsAndConditionsData", id],
    queryFn: () => getTermsAndConditionsViewById(id),
    enabled: !!id,
  });

  const sanitizedHtml = DOMPurify.sanitize(data?.content);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[50vw] h-[80vh] p-6 rounded bg-background shadow-sm border">
        <DialogTitle>
          View Terms and Conditions – <i>{data?.title}</i>
        </DialogTitle>

        <ScrollArea className="max-h-[70vh] overflow-y-auto rounded-md border p-4 bg-gray-50">
          {/* Custom typography rules on top of Tailwind prose */}
          <style>
            {`
            .custom-preview {
                white-space: pre-wrap; /* 👈 preserves \n as line breaks */
                word-wrap: break-word;
              }

              .custom-preview h1 {
                font-size: 1.5rem; /* Larger heading */
              }
              .custom-preview h4 {
                font-size: 14px;
              }
              .custom-preview p {
                color: #374151;
                font-size: 14px;
                margin-bottom: 0.5rem; /* tighter spacing */
              }
              .custom-preview ul {
                margin-left: 1.25rem; /* Tailwind's ml-5 */
                list-style-type: disc;
              }
              .custom-preview ol {
                margin-left: 1.25rem;
                list-style-type: decimal;
              }
              .custom-preview li {
                font-size: 14px;
                margin-bottom: 0.25rem;
              }
              .custom-preview b {
                font-weight: 500; /* semi-bold */
              }
              .custom-preview i {
                font-style: italic;
              }
            `}
          </style>

          <div
            className="prose prose-sm max-w-none custom-preview"
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
          />
        </ScrollArea>

        <DialogFooter>
          {/* <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div> */}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ViewTermsAndConditionsDialog;
