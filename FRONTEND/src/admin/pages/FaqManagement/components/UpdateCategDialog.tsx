import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { FaqCategory } from "@/models/adminModels/Ifaq";
import { updateCategItem } from "@/services/admin/faq/faq-service";
import { Input } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface UpdateCategDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  faqCateg: FaqCategory | null;
}

const UpdateCategDialog = ({
  isOpen,
  onOpenChange,
  faqCateg,
}: UpdateCategDialogProps) => {
  const [categoryName, setCategory] = useState("");
  const queryClient = useQueryClient();

  const resetForm = () => {
    setCategory("");
  };

  useEffect(() => {
    if (faqCateg) {
      setCategory(faqCateg.categoryName);
    }
  }, [faqCateg]);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && faqCateg) {
      setCategory(faqCateg.categoryName);
    }
  }, [isOpen, faqCateg]);

  const updateMutation = useMutation({
    mutationFn: updateCategItem,
    onSuccess: async () => {
      toast.dismiss("updating-Category");
      toast.success("Category updated successfully");
      await queryClient.invalidateQueries({ queryKey: ["FaqCategoryData"] });
      await queryClient.invalidateQueries({ queryKey: ["SelectCategoryData"] });
      onOpenChange(false);
      resetForm();
      document.body.style.pointerEvents = "auto"; // Ensure pointer-events is reset
    },
    onError: (error: any) => {
      toast.dismiss("updating-Category");
      if (error.code == "ERR_BAD_REQUEST") {
        toast.warning(error.response.data.message);
      } else {
        toast.error("Error updating Category");
      }
      console.log(faqCateg, "faqCateg");
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      document.body.style.pointerEvents = "auto";
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="p-6 max-w-lg rounded bg-background shadow-sm shadow-accent border border-accent">
        <DialogTitle>Update FAQ Category</DialogTitle>
        <DialogDescription className="text-muted-foreground italic">
          Modify the category below.
        </DialogDescription>

        <form className="space-y-4 text-foreground">
          <div className="flex flex-col space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="categoryName"
              value={categoryName}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <DialogFooter>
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
                  if (!faqCateg?.categoryID || !categoryName.trim()) {
                    alert("Input fields is required.");
                    return;
                  }

                  updateMutation.mutate({
                    categoryID: faqCateg.categoryID,
                    categoryName: categoryName,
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

export default UpdateCategDialog;
