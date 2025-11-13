import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Faq } from "@/models/adminModels/Ifaq";
import { updateFaqItem } from "@/services/admin/faq/faq-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Editor from "react-simple-wysiwyg";
import { toast } from "sonner";

interface UpdateFaqDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  faqItem: Faq | null;
}

const UpdateFaqDialog = ({
  isOpen,
  onOpenChange,
  faqItem,
}: UpdateFaqDialogProps) => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const queryClient = useQueryClient();

  const resetForm = () => {
    setQuestion("");
    setAnswer("");
  };

  useEffect(() => {
    if (faqItem) {
      setQuestion(faqItem.question);
      setAnswer(faqItem.answer);
    }
  }, [faqItem]);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && faqItem) {
      setQuestion(faqItem.question);
      setAnswer(faqItem.answer);
    }
  }, [isOpen, faqItem]);

  const updateMutation = useMutation({
    mutationFn: updateFaqItem,
    onMutate: () => {
      toast.loading("Updating FAQ...", { id: "updating-faq" });
    },
    onSuccess: async () => {
      toast.dismiss("updating-faq");
      toast.success("FAQ updated successfully");
      await queryClient.invalidateQueries({ queryKey: ["FaqsData"] });
      await queryClient.refetchQueries({ queryKey: ["FaqsData"] });
      onOpenChange(false);
      resetForm();
      document.body.style.pointerEvents = "auto"; // Ensure pointer-events is reset
    },
    onError: (error: any) => {
      toast.dismiss("updating-faq");
      if (error.code == "ERR_BAD_REQUEST") {
        toast.warning(error.response.data.message);
      } else {
        toast.error("Error updating FAQ");
      }

      console.error(error);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      document.body.style.pointerEvents = "auto";
    }
    onOpenChange(open);
  };

  useEffect(() => {
    if (isOpen) {
      const toolbar = document.querySelector(".rsw-toolbar");
      const editor = document.querySelector(".rsw-editor");
      const content = document.querySelector(".rsw-ce");

      if (toolbar) {
        toolbar.classList.add(
          "sticky",
          "top-0",
          "z-10",
          "bg-white",
          "border-b",
          "border-border"
        );
      }

      if (editor) {
        editor.classList.add("flex", "flex-col", "h-full");
      }

      if (content) {
        content.classList.add("flex-1", "overflow-y-auto", "p-2");
      }
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update FAQ Item</DialogTitle>
        <DialogDescription className="text-muted-foreground italic">
          Modify the question and answer below.
        </DialogDescription>

        <form className="space-y-4 text-foreground">
          <div className="flex flex-col space-y-2 w-[95%]">
            <Label htmlFor="question">Question</Label>
            <Textarea
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </div>
          <div className="w-[95%]">
            <Label htmlFor="answer">Answer</Label>
            <div className="border border-input rounded-md resize-y overflow-hidden h-[30vh] flex flex-col">
              <div className="flex-1 overflow-y-auto">
                <Editor
                  className="min-h-[25vh] max-h-[100%]"
                  id="answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onPaste={(e) => {
                    const clipboardItems = Array.from(
                      e.clipboardData?.items ?? []
                    );
                    const hasImageFile = clipboardItems.some((item) =>
                      item.type.startsWith("image/")
                    );
                    const html = e.clipboardData?.getData("text/html") || "";
                    const hasImageTag =
                      /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(html);

                    if (hasImageFile || hasImageTag) {
                      e.preventDefault();
                      toast.info("Pasting images is not allowed!");
                    }
                  }}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="w-[95%]">
            <div className="flex justify-end space-x-2 mt-6">
              <Button
                variant="ghost"
                onClick={() => {
                  document.body.style.pointerEvents = "auto";
                  onOpenChange(false);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="default"
                onClick={(e) => {
                  e.preventDefault();
                  if (!faqItem?.id || !question.trim() || !answer.trim()) {
                    alert("All fields are required.");
                    return;
                  }

                  updateMutation.mutate({
                    id: faqItem.id,
                    question: question.trim(),
                    answer: answer.trim(),
                  });
                }}
              >
                Save
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateFaqDialog;
